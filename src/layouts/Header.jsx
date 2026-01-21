import { Fragment } from 'react'
import { Menu, Transition } from '@headlessui/react'
import { UserCircleIcon, ArrowRightOnRectangleIcon, SparklesIcon, Cog6ToothIcon } from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import NotificationBell from '../components/NotificationBell'
import clsx from 'clsx'

const Header = ({ onToggleAI, showAI, sidebarCollapsed }) => {
  const { user, logout, hasPermission } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const canUseAI = hasPermission('ai.use')

  return (
    <header className={clsx(
      "bg-white/80 backdrop-blur-md border-b border-wati-border/50 h-16 fixed top-0 right-0 z-20 shadow-sm transition-all duration-300",
      sidebarCollapsed ? "left-20" : "left-64"
    )}>
      <div className="flex items-center justify-between h-full px-8">
        <div className="flex-1">
          <h1 className="text-xl font-bold text-wati-text tracking-tight">
            Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0] || 'User'}</span> 👋
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {canUseAI && (
            <button
              onClick={onToggleAI}
              className={clsx(
                "group flex items-center gap-2 px-4 py-2.5 transition-all duration-200 rounded-xl border font-semibold text-sm",
                showAI
                  ? "bg-gradient-to-r from-wati-green to-wati-green-dark text-white border-wati-green shadow-lg shadow-wati-green/30"
                  : "text-wati-text-light hover:text-wati-green hover:bg-wati-green/5 border-transparent hover:border-wati-green/20 hover:shadow-md"
              )}
              title="AI Assistant"
            >
              <SparklesIcon className={clsx(
                "h-5 w-5 transition-transform duration-200",
                showAI ? "animate-pulse" : "group-hover:scale-110"
              )} />
              <span className="hidden lg:inline">AI Assistant</span>
            </button>
          )}

          <NotificationBell />

          <Menu as="div" className="relative">
            <Menu.Button className="group flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-wati-green/5 transition-all duration-200 border border-transparent hover:border-wati-green/20 hover:shadow-md">
              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-wati-green to-wati-green-dark flex items-center justify-center text-white font-bold text-sm shadow-lg ring-2 ring-wati-green/20 group-hover:ring-wati-green/40 transition-all duration-200 group-hover:scale-105">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-wati-text">{user?.name?.split(' ')[0] || 'User'}</p>
                <p className="text-xs text-wati-text-light group-hover:text-wati-green transition-colors">{user?.role?.replace('_', ' ') || 'Role'}</p>
              </div>
            </Menu.Button>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="transform opacity-0 scale-95 -translate-y-2"
              enterTo="transform opacity-100 scale-100 translate-y-0"
              leave="transition ease-in duration-150"
              leaveFrom="transform opacity-100 scale-100 translate-y-0"
              leaveTo="transform opacity-0 scale-95 -translate-y-2"
            >
              <Menu.Items className="absolute right-0 mt-3 w-64 origin-top-right rounded-2xl bg-white shadow-2xl border border-wati-border/50 focus:outline-none animate-slide-down overflow-hidden">
                <div className="px-5 py-4 border-b border-wati-border/50 bg-gradient-to-r from-wati-green/5 to-wati-green-dark/5">
                  <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{user?.email}</p>
                </div>

                <div className="py-2 px-2">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => navigate('/profile')}
                        className={clsx(
                          "flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                          active ? 'bg-wati-green/10 text-wati-green' : 'text-gray-700'
                        )}
                      >
                        <UserCircleIcon className="mr-3 h-5 w-5" />
                        Profile
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => navigate('/settings')}
                        className={clsx(
                          "flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                          active ? 'bg-wati-green/10 text-wati-green' : 'text-gray-700'
                        )}
                      >
                        <Cog6ToothIcon className="mr-3 h-5 w-5" />
                        Settings
                      </button>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={handleLogout}
                        className={clsx(
                          "flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200",
                          active ? 'bg-red-50 text-red-600' : 'text-red-600'
                        )}
                      >
                        <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
                        Logout
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </header>
  )
}

export default Header
