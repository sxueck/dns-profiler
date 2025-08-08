package services

import (
	"fmt"
	"strings"
	"time"

	"dns-profiler/internal/models"
	"dns-profiler/pkg/plist"
)

type ConfigService struct{}

func NewConfigService() *ConfigService {
	return &ConfigService{}
}

func (s *ConfigService) GenerateIOSConfig(req *models.IOSConfigRequest) (*models.IOSConfigResponse, error) {
	if len(req.DNSServers) == 0 {
		return nil, fmt.Errorf("至少需要一个DNS服务器地址")
	}

	profileUUID := generateUUID()
	dnsUUID := generateUUID()
	if req.ProfileDescription == "" {
		req.ProfileDescription = "DNS配置文件，用于设置自定义DNS服务器"
	}
	if req.Organization == "" {
		req.Organization = "DNS Profiler"
	}

	var expirationDate *time.Time
	if req.ExpirationDate != "" {
		if parsed, err := time.Parse("2006-01-02", req.ExpirationDate); err == nil {
			expirationDate = &parsed
		}
	}

	// 创建DNS载荷
	dnsPayload := models.DNSPayload{
		DNSSettings: models.DNSSettingsPayload{
			DNSProtocol:              "HTTPS", // 默认使用DoH
			ServerAddresses:          req.DNSServers,
			SearchDomains:            req.SearchDomains,
			SupplementalMatchDomains: req.SupplementalMatch,
		},
		PayloadDescription:  "DNS设置",
		PayloadDisplayName:  "DNS配置",
		PayloadIdentifier:   fmt.Sprintf("com.dnsprofiler.dns.%s", dnsUUID),
		PayloadOrganization: req.Organization,
		PayloadType:         "com.apple.dnsSettings.managed",
		PayloadUUID:         dnsUUID,
		PayloadVersion:      1,
	}

	config := models.MobileConfigPayload{
		PayloadContent:           []models.DNSPayload{dnsPayload},
		PayloadDescription:       req.ProfileDescription,
		PayloadDisplayName:       req.ProfileName,
		PayloadIdentifier:        fmt.Sprintf("com.dnsprofiler.%s", profileUUID),
		PayloadOrganization:      req.Organization,
		PayloadRemovalDisallowed: false,
		PayloadType:              "Configuration",
		PayloadUUID:              profileUUID,
		PayloadVersion:           1,
		PayloadExpirationDate:    expirationDate,
	}

	plistData, err := plist.Marshal(config)
	if err != nil {
		return nil, fmt.Errorf("生成配置文件失败: %v", err)
	}
	fileName := fmt.Sprintf("%s.mobileconfig", sanitizeFileName(req.ProfileName))

	return &models.IOSConfigResponse{
		ProfileName: req.ProfileName,
		ConfigData:  string(plistData),
		FileName:    fileName,
		ContentType: "application/x-apple-aspen-config",
		Timestamp:   time.Now(),
	}, nil
}

func generateUUID() string {
	return fmt.Sprintf("%d-%d-%d-%d-%d",
		time.Now().UnixNano()%10000,
		time.Now().UnixNano()%10000,
		time.Now().UnixNano()%10000,
		time.Now().UnixNano()%10000,
		time.Now().UnixNano()%10000,
	)
}

func sanitizeFileName(name string) string {
	name = strings.ReplaceAll(name, " ", "_")
	name = strings.ReplaceAll(name, "/", "_")
	name = strings.ReplaceAll(name, "\\", "_")
	name = strings.ReplaceAll(name, ":", "_")
	name = strings.ReplaceAll(name, "*", "_")
	name = strings.ReplaceAll(name, "?", "_")
	name = strings.ReplaceAll(name, "\"", "_")
	name = strings.ReplaceAll(name, "<", "_")
	name = strings.ReplaceAll(name, ">", "_")
	name = strings.ReplaceAll(name, "|", "_")

	if len(name) > 50 {
		name = name[:50]
	}

	return name
}
