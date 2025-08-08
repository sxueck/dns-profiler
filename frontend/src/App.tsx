import { useState } from 'react'
import { Activity, Settings, Download } from 'lucide-react'
import DNSLatencyTest from './components/DNSLatencyTest'
import EDNSTest from './components/EDNSTest'
import IOSConfigGenerator from './components/IOSConfigGenerator'

type TabType = 'latency' | 'edns' | 'config'

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('latency')

  const tabs = [
    { id: 'latency' as TabType, name: 'DNS 延迟测试', icon: Activity },
    { id: 'edns' as TabType, name: 'EDNS 测试', icon: Settings },
    { id: 'config' as TabType, name: 'iOS 配置', icon: Download },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            DNS Profiler
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            DNS 性能测试工具，支持延迟测试、EDNS 功能检测和 iOS 配置文件生成
          </p>
        </div>

        <div className="flex justify-center mb-8">
          <div className="bg-white rounded-xl p-1 shadow-sm border border-gray-200">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                    activeTab === tab.id
                      ? 'bg-gray-900 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          {activeTab === 'latency' && <DNSLatencyTest />}
          {activeTab === 'edns' && <EDNSTest />}
          {activeTab === 'config' && <IOSConfigGenerator />}
        </div>
      </div>
    </div>
  )
}

export default App
