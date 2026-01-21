import { createBrowserRouter, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import MainLayout from '../layouts/MainLayout'
import Login from '../pages/Login'
import Dashboard from '../pages/Dashboard'
import Users from '../pages/Users'
import Contacts from '../pages/Contacts'
import ContactGroups from '../pages/ContactGroups'
import Templates from '../pages/Templates'
import Campaigns from '../pages/Campaigns'
import CreateCampaign from '../pages/CreateCampaign'
import CampaignDetail from '../pages/CampaignDetail'
import Approvals from '../pages/Approvals'
import Reports from '../pages/Reports'
import Profile from '../pages/Profile'
import Notifications from '../pages/Notifications'
import Settings from '../pages/Settings'
import Inbox from '../pages/Inbox'
import InteractiveTemplates from '../pages/InteractiveTemplates'
import MessageStatus from '../pages/MessageStatus'
import MediaMessages from '../pages/MediaMessages'
import WebhookSimulator from '../pages/WebhookSimulator'
import MicroservicesDashboard from '../pages/MicroservicesDashboard'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: 'users',
        element: <Users />
      },
      {
        path: 'contacts',
        element: <Contacts />
      },
      {
        path: 'contact-groups',
        element: <ContactGroups />
      },
      {
        path: 'templates',
        element: <Templates />
      },
      {
        path: 'campaigns',
        element: <Campaigns />
      },
      {
        path: 'campaigns/create',
        element: <CreateCampaign />
      },
      {
        path: 'campaigns/:id',
        element: <CampaignDetail />
      },
      {
        path: 'approvals',
        element: <Approvals />
      },
      {
        path: 'reports',
        element: <Reports />
      },
      {
        path: 'profile',
        element: <Profile />
      },
      {
        path: 'notifications',
        element: <Notifications />
      },
      {
        path: 'settings',
        element: <Settings />
      },
      {
        path: 'inbox',
        element: <Inbox />
      },
      {
        path: 'interactive-templates',
        element: <InteractiveTemplates />
      },
      {
        path: 'message-status',
        element: <MessageStatus />
      },
      {
        path: 'media-messages',
        element: <MediaMessages />
      },
      {
        path: 'webhook-simulator',
        element: <WebhookSimulator />
      },
      {
        path: 'microservices',
        element: <MicroservicesDashboard />
      },
      {
        path: '*',
        element: <Navigate to="/" replace />
      }
    ]
  },
  {
    path: '*',
    element: <Navigate to="/login" replace />
  }
])

export default router
