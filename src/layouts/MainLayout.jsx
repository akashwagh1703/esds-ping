import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import AIAssistant from '../components/AIAssistant'
import { useAuth } from '../context/AuthContext'
import { Bars3Icon } from '@heroicons/react/24/outline'
import clsx from 'clsx'

const MainLayout = () => {
  const [showAI, setShowAI] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { hasPermission } = useAuth()
  const canUseAI = hasPermission('ai.use')

  return (
    <div className="min-h-screen bg-wati-background">
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 lg:translate-x-0 ${
        mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <Sidebar
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          isCollapsed={sidebarCollapsed}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
      </div>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className="fixed top-4 left-4 z-30 lg:hidden bg-wati-green text-white p-3 rounded-xl shadow-lg"
      >
        <Bars3Icon className="h-6 w-6" />
      </button>

      <Header
        onToggleAI={() => setShowAI(!showAI)}
        showAI={showAI}
        sidebarCollapsed={sidebarCollapsed}
      />
      <main className={clsx(
        'pt-16 transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64',
        showAI && canUseAI ? 'lg:mr-[450px]' : 'mr-0'
      )}>
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
      {canUseAI && <AIAssistant isOpen={showAI} onClose={() => setShowAI(false)} />}
    </div>
  )
}

export default MainLayout
