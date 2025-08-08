import { useState } from 'react'
import { Play, Plus, X, CheckCircle, XCircle, Info } from 'lucide-react'
import { dnsApi, EDNSTestRequest, EDNSTestResponse } from '../services/api'

const DEFAULT_DNS_SERVERS = [
  '8.8.8.8',
  '8.8.4.4',
  '1.1.1.1',
  '1.0.0.1',
  '208.67.222.222',
  '208.67.220.220',
]

function EDNSTest() {
  const [domain, setDomain] = useState('google.com')
  const [dnsServers, setDnsServers] = useState<string[]>(['8.8.8.8', '1.1.1.1'])
  const [bufferSize, setBufferSize] = useState(4096)
  const [timeout, setTimeout] = useState(5)
  const [newServer, setNewServer] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<EDNSTestResponse | null>(null)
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
      const request: EDNSTestRequest = {
        domain: domain.trim(),
        dns_servers: dnsServers,
        buffer_size: bufferSize,
        timeout,
      }

      const response = await dnsApi.testEDNS(request)
      setResults(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : '测试失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">EDNS 功能测试</h2>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <Info className="text-blue-500 mt-0.5" size={20} />
            <div>
              <h4 className="font-medium text-blue-900 mb-1">关于 EDNS</h4>
              <p className="text-sm text-blue-700">
                EDNS（Extension Mechanisms for DNS）是 DNS 的扩展机制，支持更大的 UDP 包、DNS 安全扩展 (DNSSEC) 和其他高级功能。
                此测试将检查 DNS 服务器是否支持 EDNS 以及支持的功能。
              </p>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 域名输入 */}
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

          {/* 缓冲区大小 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              EDNS 缓冲区大小 (字节)
            </label>
            <select
              value={bufferSize}
              onChange={(e) => setBufferSize(Number(e.target.value))}
              className="input-field"
            >
              <option value={512}>512 (标准 DNS)</option>
              <option value={1232}>1232 (推荐)</option>
              <option value={4096}>4096 (常用)</option>
              <option value={8192}>8192 (大包)</option>
            </select>
          </div>

          {/* 超时时间 */}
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
        </div>

        {/* DNS 服务器管理 */}
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            DNS 服务器
          </label>
          
          {/* 当前服务器列表 */}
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

          {/* 添加新服务器 */}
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

          {/* 常用服务器快速添加 */}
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

        {/* 开始测试按钮 */}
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

        {/* 错误信息 */}
        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{error}</p>
          </div>
        )}
      </div>

      {/* 测试结果 */}
      {results && (
        <div className="card">
          <h3 className="text-xl font-bold text-gray-900 mb-6">EDNS 测试结果</h3>
          
          {/* 结果统计 */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <div className="result-card">
              <p className="text-sm text-gray-600">总测试数</p>
              <p className="text-2xl font-bold text-gray-900">{results.results.length}</p>
            </div>
            <div className="result-card">
              <p className="text-sm text-gray-600">EDNS 支持</p>
              <p className="text-2xl font-bold text-green-600">
                {results.results.filter(r => r.edns_support).length}
              </p>
            </div>
            <div className="result-card">
              <p className="text-sm text-gray-600">成功率</p>
              <p className="text-2xl font-bold text-blue-600">
                {((results.results.filter(r => r.success).length / results.results.length) * 100).toFixed(1)}%
              </p>
            </div>
          </div>

          {/* 详细结果 */}
          <div className="space-y-4">
            {results.results.map((result, index) => (
              <div key={index} className="result-card">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3">
                    {result.success ? (
                      <CheckCircle className="text-green-500 mt-1" size={20} />
                    ) : (
                      <XCircle className="text-red-500 mt-1" size={20} />
                    )}
                    <div>
                      <p className="font-medium text-gray-900">{result.server}</p>
                      <p className="text-sm text-gray-600">{result.domain}</p>
                      
                      {result.success && (
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className={`status-${result.edns_support ? 'success' : 'error'}`}>
                              EDNS {result.edns_support ? '支持' : '不支持'}
                            </span>
                            {result.edns_support && (
                              <span className="text-sm text-gray-600">
                                版本 {result.version}
                              </span>
                            )}
                          </div>
                          
                          {result.edns_support && (
                            <div className="text-sm text-gray-600">
                              <p>缓冲区大小: {result.buffer_size} 字节</p>
                              {result.flags.length > 0 && (
                                <p>标志: {result.flags.join(', ')}</p>
                              )}
                              {result.options.length > 0 && (
                                <p>选项: {result.options.join(', ')}</p>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      
                      {!result.success && result.error && (
                        <p className="text-sm text-red-600 mt-1">{result.error}</p>
                      )}
                    </div>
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

export default EDNSTest
