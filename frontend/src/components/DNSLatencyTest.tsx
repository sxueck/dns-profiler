import { useState } from 'react'
import { Play, Plus, X, Clock, CheckCircle, XCircle } from 'lucide-react'
import { dnsApi, DNSTestRequest, DNSTestResponse } from '../services/api'

const DEFAULT_DNS_SERVERS = [
  '8.8.8.8',
  '8.8.4.4',
  '1.1.1.1',
  '1.0.0.1',
  '208.67.222.222',
  '208.67.220.220',
]

const RECORD_TYPES = [
  { value: 'A', label: 'A (IPv4)' },
  { value: 'AAAA', label: 'AAAA (IPv6)' },
  { value: 'CNAME', label: 'CNAME' },
  { value: 'MX', label: 'MX' },
  { value: 'TXT', label: 'TXT' },
]

function DNSLatencyTest() {
  const [domain, setDomain] = useState('google.com')
  const [dnsServers, setDnsServers] = useState<string[]>(['8.8.8.8', '1.1.1.1'])
  const [recordType, setRecordType] = useState('A')
  const [timeout, setTimeout] = useState(5)
  const [iterations, setIterations] = useState(3)
  const [newServer, setNewServer] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<DNSTestResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  const addDnsServer = () => {
    if (newServer.trim() && !dnsServers.includes(newServer.trim())) {
      setDnsServers([...dnsServers, newServer.trim()])
      setNewServer('')
    }
  }

  const removeDnsServer = (server: string) => {
    setDnsServers(dnsServers.filter(s => s !== server))
  }

  const addDefaultServer = (server: string) => {
    if (!dnsServers.includes(server)) {
      setDnsServers([...dnsServers, server])
    }
  }

  const runTest = async () => {
    if (!domain.trim() || dnsServers.length === 0) {
      setError('请输入域名并至少添加一个 DNS 服务器')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const request: DNSTestRequest = {
        domain: domain.trim(),
        dns_servers: dnsServers,
        record_type: recordType,
        timeout,
        iterations,
      }

      const response = await dnsApi.testLatency(request)
      setResults(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : '测试失败')
    } finally {
      setLoading(false)
    }
  }

  const formatLatency = (ms: number) => {
    return ms < 1000 ? `${ms.toFixed(1)}ms` : `${(ms / 1000).toFixed(2)}s`
  }

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">DNS 延迟测试</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              测试域名
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="input-field"
              placeholder="例如: google.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              记录类型
            </label>
            <select
              value={recordType}
              onChange={(e) => setRecordType(e.target.value)}
              className="input-field"
            >
              {RECORD_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              超时时间 (秒)
            </label>
            <input
              type="number"
              value={timeout}
              onChange={(e) => setTimeout(Number(e.target.value))}
              className="input-field"
              min="1"
              max="30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              测试次数
            </label>
            <input
              type="number"
              value={iterations}
              onChange={(e) => setIterations(Number(e.target.value))}
              className="input-field"
              min="1"
              max="10"
            />
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            DNS 服务器
          </label>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {dnsServers.map((server) => (
              <div
                key={server}
                className="flex items-center bg-gray-100 rounded-lg px-3 py-2"
              >
                <span className="text-sm font-medium">{server}</span>
                <button
                  onClick={() => removeDnsServer(server)}
                  className="ml-2 text-gray-500 hover:text-red-500"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newServer}
              onChange={(e) => setNewServer(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addDnsServer()}
              className="input-field flex-1"
              placeholder="输入 DNS 服务器地址"
            />
            <button
              onClick={addDnsServer}
              className="btn-secondary"
            >
              <Plus size={18} />
            </button>
          </div>

          <div>
            <p className="text-sm text-gray-600 mb-2">常用 DNS 服务器:</p>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_DNS_SERVERS.map((server) => (
                <button
                  key={server}
                  onClick={() => addDefaultServer(server)}
                  disabled={dnsServers.includes(server)}
                  className="text-sm px-3 py-1 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed rounded"
                >
                  {server}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={runTest}
            disabled={loading || !domain.trim() || dnsServers.length === 0}
            className="btn-primary flex items-center space-x-2"
          >
            {loading ? (
              <div className="loading-spinner" />
            ) : (
              <Play size={18} />
            )}
            <span>{loading ? '测试中...' : '开始测试'}</span>
          </button>
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}
      </div>

      {results && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">测试结果</h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="result-card">
              <p className="text-sm text-gray-600">总测试数</p>
              <p className="text-2xl font-bold text-gray-900">{results.summary.total_tests}</p>
            </div>
            <div className="result-card">
              <p className="text-sm text-gray-600">成功率</p>
              <p className="text-2xl font-bold text-green-600">
                {((results.summary.success_count / results.summary.total_tests) * 100).toFixed(1)}%
              </p>
            </div>
            <div className="result-card">
              <p className="text-sm text-gray-600">平均延迟</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatLatency(results.summary.average_latency_ms)}
              </p>
            </div>
            <div className="result-card">
              <p className="text-sm text-gray-600">最快服务器</p>
              <p className="text-lg font-bold text-gray-900">{results.summary.fastest_server}</p>
            </div>
          </div>

          <div className="space-y-4">
            {results.results.map((result, index) => (
              <div key={index} className="result-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    {result.success ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <XCircle className="text-red-500" size={20} />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{result.server}</p>
                      <p className="text-sm text-gray-600">{result.domain} ({result.record_type})</p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    {result.success ? (
                      <div>
                        <p className="font-bold text-gray-900 flex items-center">
                          <Clock size={16} className="mr-1" />
                          {formatLatency(result.latency_ms)}
                        </p>
                        {result.response.length > 0 && (
                          <p className="text-sm text-gray-600">
                            {result.response.slice(0, 2).join(', ')}
                            {result.response.length > 2 && '...'}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-red-600">{result.error}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default DNSLatencyTest
