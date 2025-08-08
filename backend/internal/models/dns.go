package models

import "time"

// DNSTestRequest DNS测试请求
type DNSTestRequest struct {
	Domain      string   `json:"domain" binding:"required"`
	DNSServers  []string `json:"dns_servers" binding:"required"`
	RecordType  string   `json:"record_type"`
	Timeout     int      `json:"timeout"`
	Iterations  int      `json:"iterations"`
}

// DNSTestResult DNS测试结果
type DNSTestResult struct {
	Server      string        `json:"server"`
	Domain      string        `json:"domain"`
	RecordType  string        `json:"record_type"`
	Success     bool          `json:"success"`
	Latency     time.Duration `json:"latency"`
	LatencyMs   float64       `json:"latency_ms"`
	Response    []string      `json:"response"`
	Error       string        `json:"error,omitempty"`
	Timestamp   time.Time     `json:"timestamp"`
}

// DNSTestResponse DNS测试响应
type DNSTestResponse struct {
	Results   []DNSTestResult `json:"results"`
	Summary   TestSummary     `json:"summary"`
	Timestamp time.Time       `json:"timestamp"`
}

// TestSummary 测试摘要
type TestSummary struct {
	TotalTests    int           `json:"total_tests"`
	SuccessCount  int           `json:"success_count"`
	FailureCount  int           `json:"failure_count"`
	AverageLatency time.Duration `json:"average_latency"`
	AverageLatencyMs float64     `json:"average_latency_ms"`
	FastestServer string        `json:"fastest_server"`
	SlowestServer string        `json:"slowest_server"`
}

// EDNSTestRequest EDNS测试请求
type EDNSTestRequest struct {
	Domain     string   `json:"domain" binding:"required"`
	DNSServers []string `json:"dns_servers" binding:"required"`
	BufferSize int      `json:"buffer_size"`
	Timeout    int      `json:"timeout"`
}

// EDNSTestResult EDNS测试结果
type EDNSTestResult struct {
	Server       string    `json:"server"`
	Domain       string    `json:"domain"`
	Success      bool      `json:"success"`
	EDNSSupport  bool      `json:"edns_support"`
	BufferSize   int       `json:"buffer_size"`
	Version      int       `json:"version"`
	Flags        []string  `json:"flags"`
	Options      []string  `json:"options"`
	Error        string    `json:"error,omitempty"`
	Timestamp    time.Time `json:"timestamp"`
}

// EDNSTestResponse EDNS测试响应
type EDNSTestResponse struct {
	Results   []EDNSTestResult `json:"results"`
	Timestamp time.Time        `json:"timestamp"`
}
