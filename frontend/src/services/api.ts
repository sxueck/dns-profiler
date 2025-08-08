import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// DNS 测试相关接口
export interface DNSTestRequest {
  domain: string
  dns_servers: string[]
  record_type?: string
  timeout?: number
  iterations?: number
}

export interface DNSTestResult {
  server: string
  domain: string
  record_type: string
  success: boolean
  latency: number
  latency_ms: number
  response: string[]
  error?: string
  timestamp: string
}

export interface TestSummary {
  total_tests: number
  success_count: number
  failure_count: number
  average_latency: number
  average_latency_ms: number
  fastest_server: string
  slowest_server: string
}

export interface DNSTestResponse {
  results: DNSTestResult[]
  summary: TestSummary
  timestamp: string
}

// EDNS 测试相关接口
export interface EDNSTestRequest {
  domain: string
  dns_servers: string[]
  buffer_size?: number
  timeout?: number
}

export interface EDNSTestResult {
  server: string
  domain: string
  success: boolean
  edns_support: boolean
  buffer_size: number
  version: number
  flags: string[]
  options: string[]
  error?: string
  timestamp: string
}

export interface EDNSTestResponse {
  results: EDNSTestResult[]
  timestamp: string
}

// iOS 配置相关接口
export interface IOSConfigRequest {
  profile_name: string
  profile_description?: string
  dns_servers: string[]
  search_domains?: string[]
  supplemental_match?: string[]
  organization?: string
  expiration_date?: string
}

export interface IOSConfigResponse {
  profile_name: string
  config_data: string
  file_name: string
  content_type: string
  timestamp: string
}

// API 方法
export const dnsApi = {
  // DNS 延迟测试
  testLatency: async (request: DNSTestRequest): Promise<DNSTestResponse> => {
    const response = await api.post('/dns/test', request)
    return response.data
  },

  // EDNS 测试
  testEDNS: async (request: EDNSTestRequest): Promise<EDNSTestResponse> => {
    const response = await api.post('/dns/edns', request)
    return response.data
  },
}

export const configApi = {
  // 生成 iOS 配置文件
  generateIOSConfig: async (request: IOSConfigRequest): Promise<IOSConfigResponse> => {
    const response = await api.post('/config/ios', request)
    return response.data
  },

  // 下载 iOS 配置文件
  downloadIOSConfig: async (request: IOSConfigRequest): Promise<Blob> => {
    const response = await api.post('/config/ios?download=true', request, {
      responseType: 'blob',
    })
    return response.data
  },
}

// 错误处理
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error)
    }
    throw error
  }
)

export default api
