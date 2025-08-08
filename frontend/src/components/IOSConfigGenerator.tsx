import { useState } from 'react'
import { Download, Plus, X, Smartphone, Info } from 'lucide-react'
import { configApi, IOSConfigRequest } from '../services/api'

const DEFAULT_DNS_SERVERS = [
  '8.8.8.8',
  '8.8.4.4',
  '1.1.1.1',
  '1.0.0.1',
  '208.67.222.222',
  '208.67.220.220',
]

function IOSConfigGenerator() {
  const [profileName, setProfileName] = useState('自定义 DNS 配置')
  const [profileDescription, setProfileDescription] = useState('')
  const [organization, setOrganization] = useState('DNS Profiler')
  const [dnsServers, setDnsServers] = useState<string[]>(['1.1.1.1', '1.0.0.1'])
  const [searchDomains, setSearchDomains] = useState<string[]>([])
  const [supplementalMatch, setSupplementalMatch] = useState<string[]>([])
  const [expirationDate, setExpirationDate] = useState('')
  const [newServer, setNewServer] = useState('')
  const [newSearchDomain, setNewSearchDomain] = useState('')
  const [newSupplementalDomain, setNewSupplementalDomain] = useState('')
  const [loading, setLoading] = useState(false)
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

  const addSearchDomain = () => {
    if (newSearchDomain.trim() && !searchDomains.includes(newSearchDomain.trim())) {
      setSearchDomains([...searchDomains, newSearchDomain.trim()])
      setNewSearchDomain('')
    }
  }

  const removeSearchDomain = (domain: string) => {
    setSearchDomains(searchDomains.filter(d => d !== domain))
  }

  const addSupplementalDomain = () => {
    if (newSupplementalDomain.trim() && !supplementalMatch.includes(newSupplementalDomain.trim())) {
      setSupplementalMatch([...supplementalMatch, newSupplementalDomain.trim()])
      setNewSupplementalDomain('')
    }
  }

  const removeSupplementalDomain = (domain: string) => {
    setSupplementalMatch(supplementalMatch.filter(d => d !== domain))
  }

  const generateConfig = async () => {
    if (!profileName.trim() || dnsServers.length === 0) {
      setError('请输入配置文件名称并至少添加一个 DNS 服务器')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const request: IOSConfigRequest = {
        profile_name: profileName.trim(),
        profile_description: profileDescription.trim() || undefined,
        dns_servers: dnsServers,
        search_domains: searchDomains.length > 0 ? searchDomains : undefined,
        supplemental_match: supplementalMatch.length > 0 ? supplementalMatch : undefined,
        organization: organization.trim() || undefined,
        expiration_date: expirationDate || undefined,
      }

      const blob = await configApi.downloadIOSConfig(request)
      
      // 创建下载链接
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `${profileName.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}.mobileconfig`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成配置文件失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* 配置生成器 */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">iOS DNS 配置文件生成器</h2>
        
        {/* 使用说明 */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start space-x-3">
            <Smartphone className="text-blue-500 mt-0.5" size={20} />
            <div>
              <h4 className="font-medium text-blue-900 mb-1">使用说明</h4>
              <p className="text-sm text-blue-700 mb-2">
                生成的 .mobileconfig 文件可以直接安装到 iOS 设备上，自动配置 DNS 设置。
              </p>
              <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                <li>填写配置信息并点击生成配置文件</li>
                <li>将下载的文件发送到 iOS 设备</li>
                <li>在 iOS 设备上打开文件并按提示安装</li>
                <li>在设置 → 通用 → VPN 与设备管理中查看已安装的配置</li>
              </ol>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* 基本信息 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                配置文件名称 *
              </label>
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="input-field"
                placeholder="例如: 自定义 DNS 配置"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                组织名称
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                className="input-field"
                placeholder="例如: DNS Profiler"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              配置描述
            </label>
            <textarea
              value={profileDescription}
              onChange={(e) => setProfileDescription(e.target.value)}
              className="input-field"
              rows={3}
              placeholder="可选：描述此 DNS 配置的用途"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              过期日期 (可选)
            </label>
            <input
              type="date"
              value={expirationDate}
              onChange={(e) => setExpirationDate(e.target.value)}
              className="input-field"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          {/* DNS 服务器 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              DNS 服务器 *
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
                onKeyPress={(e) => e.key === 'Enter' && addDnsServer()}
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

          {/* 搜索域 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              搜索域 (可选)
            </label>
            <p className="text-sm text-gray-500 mb-3">
              当查询不完整的主机名时，系统会自动添加这些域名后缀进行查询
            </p>
            
            {searchDomains.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {searchDomains.map((domain) => (
                  <div
                    key={domain}
                    className="flex items-center bg-gray-100 rounded-lg px-3 py-2"
                  >
                    <span className="text-sm font-medium">{domain}</span>
                    <button
                      onClick={() => removeSearchDomain(domain)}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newSearchDomain}
                onChange={(e) => setNewSearchDomain(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSearchDomain()}
                className="input-field flex-1"
                placeholder="例如: company.com"
              />
              <button
                onClick={addSearchDomain}
                className="btn-secondary"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* 补充匹配域 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              补充匹配域 (可选)
            </label>
            <p className="text-sm text-gray-500 mb-3">
              只有匹配这些域名的查询才会使用此 DNS 配置
            </p>
            
            {supplementalMatch.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {supplementalMatch.map((domain) => (
                  <div
                    key={domain}
                    className="flex items-center bg-gray-100 rounded-lg px-3 py-2"
                  >
                    <span className="text-sm font-medium">{domain}</span>
                    <button
                      onClick={() => removeSupplementalDomain(domain)}
                      className="ml-2 text-gray-500 hover:text-red-500"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={newSupplementalDomain}
                onChange={(e) => setNewSupplementalDomain(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && addSupplementalDomain()}
                className="input-field flex-1"
                placeholder="例如: internal.company.com"
              />
              <button
                onClick={addSupplementalDomain}
                className="btn-secondary"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          {/* 生成按钮 */}
          <div>
            <button
              onClick={generateConfig}
              disabled={loading || !profileName.trim() || dnsServers.length === 0}
              className="btn-primary flex items-center space-x-2"
            >
              {loading ? (
                <div className="loading-spinner" />
              ) : (
                <Download size={18} />
              )}
              <span>{loading ? '生成中...' : '生成并下载配置文件'}</span>
            </button>
          </div>

          {/* 错误信息 */}
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">{error}</p>
            </div>
          )}
        </div>
      </div>

      {/* 安装指南 */}
      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">安装指南</h3>
        
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
              1
            </div>
            <div>
              <h4 className="font-medium text-gray-900">下载配置文件</h4>
              <p className="text-sm text-gray-600">点击上方按钮生成并下载 .mobileconfig 文件</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
              2
            </div>
            <div>
              <h4 className="font-medium text-gray-900">传输到 iOS 设备</h4>
              <p className="text-sm text-gray-600">通过邮件、AirDrop 或其他方式将文件发送到 iOS 设备</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
              3
            </div>
            <div>
              <h4 className="font-medium text-gray-900">安装配置</h4>
              <p className="text-sm text-gray-600">在 iOS 设备上打开文件，按照提示完成安装</p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0 w-6 h-6 bg-gray-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
              4
            </div>
            <div>
              <h4 className="font-medium text-gray-900">验证安装</h4>
              <p className="text-sm text-gray-600">在设置 → 通用 → VPN 与设备管理中查看已安装的配置文件</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default IOSConfigGenerator
