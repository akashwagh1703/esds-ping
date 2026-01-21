import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  HomeIcon,
  UserGroupIcon,
  DocumentTextIcon,
  MegaphoneIcon,
  ChartBarIcon,
  UsersIcon,
  CheckCircleIcon,
  ChatBubbleLeftRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  InboxIcon,
  ServerIcon,
  SparklesIcon,
  ArrowPathIcon,
  PhotoIcon,
  BoltIcon
} from '@heroicons/react/24/outline'
import { useAuth } from '../context/AuthContext'
import clsx from 'clsx'

const Sidebar = ({ onToggleCollapse, isCollapsed }) => {
  const { user, hasPermission, companyName } = useAuth()
  const [expandedMenus, setExpandedMenus] = useState({})

  const navigation = [
    { name: 'Dashboard', href: '/', icon: HomeIcon, permission: null },
    { name: 'Campaigns', href: '/campaigns', icon: MegaphoneIcon, permission: null },
    { name: 'Templates', href: '/templates', icon: DocumentTextIcon, permission: 'template.manage' },
    { 
      name: 'Contacts', 
      icon: UserGroupIcon, 
      permission: null,
      submenu: [
        { name: 'All Contacts', href: '/contacts', icon: UserGroupIcon, permission: null },
        { name: 'Contact Groups', href: '/contact-groups', icon: UsersIcon, permission: null }
      ]
    },
    { 
      name: 'Communication', 
      icon: ChatBubbleLeftRightIcon, 
      permission: null,
      submenu: [
        { name: 'Inbox', href: '/inbox', icon: InboxIcon, permission: null },
        { name: 'Reports', href: '/reports', icon: ChartBarIcon, permission: 'report.view' }
      ]
    },
    { 
      name: 'Management', 
      icon: UsersIcon, 
      permission: null,
      submenu: [
        { name: 'Approvals', href: '/approvals', icon: CheckCircleIcon, permission: 'campaign.approve' },
        { name: 'Users', href: '/users', icon: UsersIcon, permission: 'user.manage' }
      ]
    },
    { 
      name: 'Advanced', 
      icon: BoltIcon, 
      permission: null,
      submenu: [
        { name: 'Microservices', href: '/microservices', icon: ServerIcon, permission: null },
        { name: 'Interactive Templates', href: '/interactive-templates', icon: SparklesIcon, permission: 'template.manage' },
        { name: 'Media Messages', href: '/media-messages', icon: PhotoIcon, permission: null },
        { name: 'Message Status', href: '/message-status', icon: ArrowPathIcon, permission: null },
        { name: 'Webhook Simulator', href: '/webhook-simulator', icon: BoltIcon, permission: null }
      ]
    }
  ]

  const toggleSubmenu = (menuName) => {
    setExpandedMenus(prev => ({
      ...prev,
      [menuName]: !prev[menuName]
    }))
  }

  const filteredNavigation = navigation.filter(
    item => !item.permission || hasPermission(item.permission)
  )

  return (
    <div className={clsx(
      "flex flex-col bg-wati-sidebar h-screen fixed left-0 top-0 shadow-2xl transition-all duration-300 z-30",
      isCollapsed ? "w-20" : "w-64"
    )}>
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-300/30 backdrop-blur-sm">
        <div className="flex items-center overflow-hidden">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white flex-shrink-0 shadow-lg transform hover:scale-110 transition-transform duration-200 p-1">
            <img src="/esds_ping.png" alt="ESDS Ping" className="w-full h-full object-contain" />
          </div>
          {!isCollapsed && (
            <span className="ml-3 text-lg font-bold text-esds-blue tracking-tight animate-fade-in">
              {companyName}
            </span>
          )}
        </div>
        <button
          onClick={onToggleCollapse}
          className="text-gray-600 hover:text-esds-blue transition-all duration-200 p-1.5 rounded-lg hover:bg-wati-sidebar-hover active:scale-95"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? (
            <ChevronRightIcon className="h-5 w-5 animate-fade-in" />
          ) : (
            <ChevronLeftIcon className="h-5 w-5 animate-fade-in" />
          )}
        </button>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-2 overflow-y-auto scrollbar-custom">
        {navigation.map((item, index) => {
          if (!item.permission || hasPermission(item.permission)) {
            if (item.submenu) {
              const filteredSubmenu = item.submenu.filter(sub => !sub.permission || hasPermission(sub.permission))
              if (filteredSubmenu.length === 0) return null
              
              return (
                <div key={item.name} style={{ animationDelay: `${index * 0.05}s` }} className="animate-fade-in">
                  <button
                    onClick={() => toggleSubmenu(item.name)}
                    className={clsx(
                      'group flex items-center w-full px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-200',
                      'text-wati-text hover:bg-wati-sidebar-hover hover:text-esds-blue',
                      isCollapsed && 'justify-center'
                    )}
                    title={isCollapsed ? item.name : ''}
                  >
                    <item.icon className={clsx(
                      "h-5 w-5 flex-shrink-0 transition-transform duration-200",
                      !isCollapsed && "mr-3"
                    )} />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 text-left">{item.name}</span>
                        <ChevronDownIcon className={clsx(
                          "h-4 w-4 transition-transform duration-200",
                          expandedMenus[item.name] && "rotate-180"
                        )} />
                      </>
                    )}
                  </button>
                  {!isCollapsed && expandedMenus[item.name] && (
                    <div className="ml-4 mt-1 space-y-1">
                      {filteredSubmenu.map((subItem) => (
                        <NavLink
                          key={subItem.name}
                          to={subItem.href}
                          className={({ isActive }) =>
                            clsx(
                              'group flex items-center px-4 py-2 text-sm font-medium rounded-lg transition-all duration-300 relative overflow-hidden',
                              isActive
                                ? 'shadow-md shadow-wati-sidebar-active/20'
                                : 'text-wati-text hover:bg-wati-sidebar-hover hover:text-esds-blue'
                            )
                          }
                        >
                          {({ isActive }) => (
                            <>
                              {/* Active Background for submenu */}
                              {isActive && (
                                <div className="absolute inset-0 bg-wati-sidebar-active rounded-lg" />
                              )}

                              <subItem.icon className={clsx(
                                "h-4 w-4 mr-3 flex-shrink-0 z-10 relative transition-transform duration-200 group-hover:scale-110",
                                isActive ? "text-white" : "text-wati-text"
                              )} />
                              <span className={clsx(
                                "z-10 relative",
                                isActive ? "text-white font-medium" : "text-wati-text"
                              )}>{subItem.name}</span>
                            </>
                          )}
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              )
            }
            
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  clsx(
                    'group flex items-center px-4 py-3 text-sm font-semibold rounded-xl transition-all duration-300 relative overflow-hidden',
                    isActive
                      ? 'shadow-lg shadow-wati-sidebar-active/30'
                      : 'text-wati-text hover:bg-wati-sidebar-hover hover:text-esds-blue hover:shadow-md',
                    isCollapsed && 'justify-center',
                    'animate-fade-in'
                  )
                }
                style={{ animationDelay: `${index * 0.05}s` }}
                title={isCollapsed ? item.name : ''}
              >
                {({ isActive }) => (
                  <>
                    {/* Active Background */}
                    {isActive && (
                      <div className="absolute inset-0 bg-wati-sidebar-active rounded-xl" />
                    )}

                    {/* Icon and Text */}
                    <item.icon className={clsx(
                      "h-5 w-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110 z-10 relative",
                      !isCollapsed && "mr-3",
                      isActive ? "text-white" : "text-wati-text"
                    )} />
                    {!isCollapsed && (
                      <span className={clsx(
                        "animate-fade-in z-10 relative font-semibold",
                        isActive ? "text-white" : "text-wati-text"
                      )}>{item.name}</span>
                    )}
                  </>
                )}
              </NavLink>
            )
          }
          return null
        })}
      </nav>

      <div className="p-4 border-t border-gray-300/30 bg-wati-sidebar/50 backdrop-blur-sm">
        <div className={clsx(
          "group flex items-center px-3 py-3 rounded-xl hover:bg-wati-sidebar-hover transition-all duration-200 cursor-pointer relative overflow-hidden",
          isCollapsed && "justify-center"
        )}>
          {/* Hover Gradient Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-esds-blue/10 to-esds-blue/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />

          <div className="flex-shrink-0 relative z-10">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-esds-blue to-esds-blue-hover flex items-center justify-center text-white font-bold text-sm shadow-lg ring-2 ring-esds-blue/20 group-hover:ring-esds-blue/40 transition-all duration-200 group-hover:scale-105">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
          </div>
          {!isCollapsed && (
            <div className="ml-3 flex-1 min-w-0 relative z-10 animate-fade-in">
              <p className="text-sm font-semibold text-wati-text truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-wati-text-light truncate mt-0.5 group-hover:text-esds-blue transition-colors">
                {user?.role?.replace('_', ' ') || 'Role'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Sidebar
