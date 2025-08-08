package models

import "time"

// IOSConfigRequest iOS配置文件生成请求
type IOSConfigRequest struct {
	ProfileName        string   `json:"profile_name" binding:"required"`
	ProfileDescription string   `json:"profile_description"`
	DNSServers         []string `json:"dns_servers" binding:"required"`
	SearchDomains      []string `json:"search_domains"`
	SupplementalMatch  []string `json:"supplemental_match"`
	Organization       string   `json:"organization"`
	ExpirationDate     string   `json:"expiration_date"`
}

// IOSConfigResponse iOS配置文件生成响应
type IOSConfigResponse struct {
	ProfileName string    `json:"profile_name"`
	ConfigData  string    `json:"config_data"`
	FileName    string    `json:"file_name"`
	ContentType string    `json:"content_type"`
	Timestamp   time.Time `json:"timestamp"`
}

// DNSSettings DNS设置结构
type DNSSettings struct {
	DNSSettings struct {
		DNSProtocol           string   `plist:"DNSProtocol"`
		ServerAddresses       []string `plist:"ServerAddresses"`
		SearchDomains         []string `plist:"SearchDomains,omitempty"`
		SupplementalMatchDomains []string `plist:"SupplementalMatchDomains,omitempty"`
	} `plist:"DNSSettings"`
}

// MobileConfigPayload iOS配置文件载荷结构
type MobileConfigPayload struct {
	PayloadContent      []DNSPayload `plist:"PayloadContent"`
	PayloadDescription  string       `plist:"PayloadDescription"`
	PayloadDisplayName  string       `plist:"PayloadDisplayName"`
	PayloadIdentifier   string       `plist:"PayloadIdentifier"`
	PayloadOrganization string       `plist:"PayloadOrganization"`
	PayloadRemovalDisallowed bool    `plist:"PayloadRemovalDisallowed"`
	PayloadType         string       `plist:"PayloadType"`
	PayloadUUID         string       `plist:"PayloadUUID"`
	PayloadVersion      int          `plist:"PayloadVersion"`
	PayloadExpirationDate *time.Time `plist:"PayloadExpirationDate,omitempty"`
}

// DNSPayload DNS载荷结构
type DNSPayload struct {
	DNSSettings         DNSSettingsPayload `plist:"DNSSettings"`
	PayloadDescription  string             `plist:"PayloadDescription"`
	PayloadDisplayName  string             `plist:"PayloadDisplayName"`
	PayloadIdentifier   string             `plist:"PayloadIdentifier"`
	PayloadOrganization string             `plist:"PayloadOrganization"`
	PayloadType         string             `plist:"PayloadType"`
	PayloadUUID         string             `plist:"PayloadUUID"`
	PayloadVersion      int                `plist:"PayloadVersion"`
}

// DNSSettingsPayload DNS设置载荷
type DNSSettingsPayload struct {
	DNSProtocol              string   `plist:"DNSProtocol"`
	ServerAddresses          []string `plist:"ServerAddresses"`
	SearchDomains            []string `plist:"SearchDomains,omitempty"`
	SupplementalMatchDomains []string `plist:"SupplementalMatchDomains,omitempty"`
}
