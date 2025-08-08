package services

import (
	"fmt"
	"strings"
	"time"

	"github.com/miekg/dns"

	"dns-profiler/internal/models"
)

type DNSService struct {
	client *dns.Client
}

func NewDNSService() *DNSService {
	return &DNSService{
		client: &dns.Client{
			Timeout: 5 * time.Second,
		},
	}
}

func (s *DNSService) TestDNSLatency(req *models.DNSTestRequest) (*models.DNSTestResponse, error) {
	if req.Timeout == 0 {
		req.Timeout = 5
	}
	if req.Iterations == 0 {
		req.Iterations = 1
	}
	if req.RecordType == "" {
		req.RecordType = "A"
	}

	s.client.Timeout = time.Duration(req.Timeout) * time.Second

	var allResults []models.DNSTestResult

	for _, server := range req.DNSServers {
		for i := 0; i < req.Iterations; i++ {
			result := s.testSingleDNS(req.Domain, server, req.RecordType)
			allResults = append(allResults, result)
		}
	}

	summary := s.calculateSummary(allResults)

	return &models.DNSTestResponse{
		Results:   allResults,
		Summary:   summary,
		Timestamp: time.Now(),
	}, nil
}

func (s *DNSService) testSingleDNS(domain, server, recordType string) models.DNSTestResult {
	result := models.DNSTestResult{
		Server:     server,
		Domain:     domain,
		RecordType: recordType,
		Timestamp:  time.Now(),
	}

	if !strings.Contains(server, ":") {
		server = server + ":53"
	}
	msg := new(dns.Msg)
	qtype := dns.StringToType[strings.ToUpper(recordType)]
	if qtype == 0 {
		qtype = dns.TypeA
	}
	msg.SetQuestion(dns.Fqdn(domain), qtype)

	start := time.Now()
	resp, _, err := s.client.Exchange(msg, server)
	latency := time.Since(start)

	result.Latency = latency
	result.LatencyMs = float64(latency.Nanoseconds()) / 1e6

	if err != nil {
		result.Success = false
		result.Error = err.Error()
		return result
	}

	if resp == nil || resp.Rcode != dns.RcodeSuccess {
		result.Success = false
		if resp != nil {
			result.Error = fmt.Sprintf("DNS query failed with rcode: %d", resp.Rcode)
		} else {
			result.Error = "No response received"
		}
		return result
	}

	result.Success = true
	result.Response = s.parseResponse(resp, recordType)

	return result
}

func (s *DNSService) parseResponse(resp *dns.Msg, recordType string) []string {
	var responses []string

	for _, answer := range resp.Answer {
		switch strings.ToUpper(recordType) {
		case "A":
			if a, ok := answer.(*dns.A); ok {
				responses = append(responses, a.A.String())
			}
		case "AAAA":
			if aaaa, ok := answer.(*dns.AAAA); ok {
				responses = append(responses, aaaa.AAAA.String())
			}
		case "CNAME":
			if cname, ok := answer.(*dns.CNAME); ok {
				responses = append(responses, cname.Target)
			}
		case "MX":
			if mx, ok := answer.(*dns.MX); ok {
				responses = append(responses, fmt.Sprintf("%d %s", mx.Preference, mx.Mx))
			}
		case "TXT":
			if txt, ok := answer.(*dns.TXT); ok {
				responses = append(responses, strings.Join(txt.Txt, " "))
			}
		default:
			responses = append(responses, answer.String())
		}
	}

	return responses
}

func (s *DNSService) calculateSummary(results []models.DNSTestResult) models.TestSummary {
	summary := models.TestSummary{
		TotalTests: len(results),
	}

	if len(results) == 0 {
		return summary
	}

	var totalLatency time.Duration
	var successResults []models.DNSTestResult
	serverLatencies := make(map[string][]time.Duration)

	for _, result := range results {
		if result.Success {
			summary.SuccessCount++
			successResults = append(successResults, result)
			totalLatency += result.Latency
			serverLatencies[result.Server] = append(serverLatencies[result.Server], result.Latency)
		} else {
			summary.FailureCount++
		}
	}

	if summary.SuccessCount > 0 {
		summary.AverageLatency = totalLatency / time.Duration(summary.SuccessCount)
		summary.AverageLatencyMs = float64(summary.AverageLatency.Nanoseconds()) / 1e6

		serverAvgLatencies := make(map[string]time.Duration)
		for server, latencies := range serverLatencies {
			var total time.Duration
			for _, lat := range latencies {
				total += lat
			}
			serverAvgLatencies[server] = total / time.Duration(len(latencies))
		}

		var fastest, slowest string
		var fastestLatency, slowestLatency time.Duration
		first := true

		for server, avgLatency := range serverAvgLatencies {
			if first {
				fastest = server
				slowest = server
				fastestLatency = avgLatency
				slowestLatency = avgLatency
				first = false
			} else {
				if avgLatency < fastestLatency {
					fastest = server
					fastestLatency = avgLatency
				}
				if avgLatency > slowestLatency {
					slowest = server
					slowestLatency = avgLatency
				}
			}
		}

		summary.FastestServer = fastest
		summary.SlowestServer = slowest
	}

	return summary
}

func (s *DNSService) TestEDNS(req *models.EDNSTestRequest) (*models.EDNSTestResponse, error) {
	if req.Timeout == 0 {
		req.Timeout = 5
	}
	if req.BufferSize == 0 {
		req.BufferSize = 4096
	}

	s.client.Timeout = time.Duration(req.Timeout) * time.Second

	var results []models.EDNSTestResult

	for _, server := range req.DNSServers {
		result := s.testSingleEDNS(req.Domain, server, req.BufferSize)
		results = append(results, result)
	}

	return &models.EDNSTestResponse{
		Results:   results,
		Timestamp: time.Now(),
	}, nil
}

func (s *DNSService) testSingleEDNS(domain, server string, bufferSize int) models.EDNSTestResult {
	result := models.EDNSTestResult{
		Server:     server,
		Domain:     domain,
		BufferSize: bufferSize,
		Timestamp:  time.Now(),
	}

	if !strings.Contains(server, ":") {
		server = server + ":53"
	}

	msg := new(dns.Msg)
	msg.SetQuestion(dns.Fqdn(domain), dns.TypeA)
	opt := &dns.OPT{
		Hdr: dns.RR_Header{
			Name:   ".",
			Rrtype: dns.TypeOPT,
			Class:  uint16(bufferSize),
		},
	}
	msg.Extra = append(msg.Extra, opt)

	resp, _, err := s.client.Exchange(msg, server)

	if err != nil {
		result.Success = false
		result.Error = err.Error()
		return result
	}

	if resp == nil {
		result.Success = false
		result.Error = "No response received"
		return result
	}

	result.Success = true
	for _, extra := range resp.Extra {
		if opt, ok := extra.(*dns.OPT); ok {
			result.EDNSSupport = true
			result.Version = int(opt.Version())
			result.BufferSize = int(opt.UDPSize())

			if opt.Do() {
				result.Flags = append(result.Flags, "DO")
			}

			for _, option := range opt.Option {
				switch option.(type) {
				case *dns.EDNS0_NSID:
					result.Options = append(result.Options, "NSID")
				case *dns.EDNS0_SUBNET:
					result.Options = append(result.Options, "CLIENT-SUBNET")
				case *dns.EDNS0_COOKIE:
					result.Options = append(result.Options, "COOKIE")
				default:
					result.Options = append(result.Options, "UNKNOWN")
				}
			}
			break
		}
	}

	return result
}
