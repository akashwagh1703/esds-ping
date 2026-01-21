import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import OnboardingWizard from '../components/OnboardingWizard'
import { reportsAPI, campaignsAPI, approvalsAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { formatDate } from '../utils/helpers'
import {
  MegaphoneIcon,
  PaperAirplaneIcon,
  CheckCircleIcon,
  ChartBarIcon,
  PlusIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import clsx from 'clsx'
import ErrorMessage from '../components/ErrorMessage'
import LoadingSpinner from '../components/LoadingSpinner'
import ProgressBar from '../components/ProgressBar'
import Tooltip from '../components/Tooltip'

const Dashboard = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [analytics, setAnalytics] = useState({
    totalCampaigns: 0,
    activeCampaigns: 0,
    totalMessagesSent: 0,
    deliveryRate: 0,
    recentActivity: []
  })
  const [recentCampaigns, setRecentCampaigns] = useState([])
  const [pendingApprovals, setPendingApprovals] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showOnboarding, setShowOnboarding] = useState(false)

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Good Morning'
    if (hour < 18) return 'Good Afternoon'
    return 'Good Evening'
  }

  useEffect(() => {
    fetchDashboardData()
    const hasSeenOnboarding = localStorage.getItem('hasSeenOnboarding')
    if (!hasSeenOnboarding) {
      setShowOnboarding(true)
    }
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const [dashboardData, campaignsData, approvalsData] = await Promise.all([
        reportsAPI.getDashboard({ dateRange: '7days' }),
        campaignsAPI.getAll({ limit: 5, sortBy: 'createdAt', sortOrder: 'DESC' }),
        approvalsAPI.getStats().catch(() => ({ data: { pending: 0 } }))
      ])
      setAnalytics(dashboardData.data || dashboardData)
      const campaigns = Array.isArray(campaignsData.data) ? campaignsData.data : []
      setRecentCampaigns(campaigns.slice(0, 5))
      setPendingApprovals(approvalsData.data?.pending || 0)
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
      setError('Unable to load dashboard data. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const stats = [
    {
      name: '📢 Total Campaigns',
      value: analytics.totalCampaigns,
      icon: MegaphoneIcon,
      color: 'bg-blue-500',
      description: 'Message blasts sent'
    },
    {
      name: '🚀 Active Now',
      value: analytics.activeCampaigns,
      icon: PaperAirplaneIcon,
      color: 'bg-green-500',
      description: 'Currently running'
    },
    {
      name: '✉️ Messages Sent',
      value: analytics.totalMessagesSent.toLocaleString(),
      icon: CheckCircleIcon,
      color: 'bg-purple-500',
      description: 'Total delivered'
    },
    {
      name: '✅ Success Rate',
      value: `${analytics.deliveryRate}%`,
      icon: ChartBarIcon,
      color: 'bg-indigo-500',
      description: 'Messages delivered'
    }
  ]

  return (
    <>
      {showOnboarding && (
        <OnboardingWizard
          onComplete={() => {
            setShowOnboarding(false)
            localStorage.setItem('hasSeenOnboarding', 'true')
            fetchDashboardData()
          }}
        />
      )}
    <div className="space-y-6 max-w-7xl mx-auto">
      {loading ? (
        <LoadingSpinner message="Loading your dashboard..." size="lg" />
      ) : error ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="max-w-md w-full">
            <ErrorMessage
              type="error"
              title="Oops! Something went wrong"
              message={error}
              action="Try Again"
              onAction={fetchDashboardData}
            />
          </div>
        </div>
      ) : (
        <>
      {/* Welcome Header */}
      <div className="bg-esds-blue rounded-xl p-8 text-white shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">{getGreeting()}, {user?.name}!</h1>
            <p className="text-white/90 text-lg">Here's what's happening with your messages today</p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="sm"
              icon={<ArrowPathIcon className="h-5 w-5" />}
              onClick={fetchDashboardData}
              className="bg-white/20 text-white hover:bg-white/30 border-white/30"
              title="Refresh your dashboard data"
            >
              Refresh
            </Button>
            <Button
              variant="secondary"
              size="lg"
              icon={<PaperAirplaneIcon className="h-5 w-5" />}
              onClick={() => navigate('/campaigns/create')}
              className="bg-white text-esds-blue hover:bg-gray-50"
              title="Send messages to your customers"
            >
              Send Messages
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats - Big Numbers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-2 border-esds-blue hover:border-esds-blue-hover transition-colors shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-esds-cloud-light rounded-lg flex-shrink-0">
              <MegaphoneIcon className="h-6 w-6 text-esds-blue" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-wati-text-light mb-1">Total Campaigns</p>
              <p className="text-3xl font-bold text-wati-text">{analytics.totalCampaigns}</p>
              <p className="text-xs text-wati-text-light mt-1">Message blasts sent</p>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-2 border-esds-green hover:border-esds-green-light transition-colors shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-50 rounded-lg flex-shrink-0">
              <PaperAirplaneIcon className="h-6 w-6 text-esds-green" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-wati-text-light mb-1">Active Now</p>
              <p className="text-3xl font-bold text-esds-green">{analytics.activeCampaigns}</p>
              <p className="text-xs text-wati-text-light mt-1">Currently running</p>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-2 border-esds-blue hover:border-esds-blue-hover transition-colors shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-esds-cloud-light rounded-lg flex-shrink-0">
              <CheckCircleIcon className="h-6 w-6 text-esds-blue" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-wati-text-light mb-1">Messages Sent</p>
              <p className="text-3xl font-bold text-wati-text">{analytics.totalMessagesSent.toLocaleString()}</p>
              <p className="text-xs text-wati-text-light mt-1">Successfully delivered</p>
            </div>
          </div>
        </Card>

        <Card className="bg-white border-2 border-esds-blue hover:border-esds-blue-hover transition-colors shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-esds-cloud-light rounded-lg flex-shrink-0">
              <ChartBarIcon className="h-6 w-6 text-esds-blue" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-sm text-wati-text-light">Success Rate</p>
                <Tooltip text="Percentage of messages successfully delivered" />
              </div>
              <p className="text-3xl font-bold text-wati-text mb-2">{analytics.deliveryRate}%</p>
              <ProgressBar value={analytics.deliveryRate} color="blue" size="sm" showLabel={false} />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="shadow-sm">
        <h2 className="text-xl font-bold text-wati-text mb-6 flex items-center gap-2">
          <SparklesIcon className="h-6 w-6 text-esds-blue" />
          What would you like to do?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/campaigns/create')}
            className="p-6 bg-esds-blue text-white rounded-xl hover:bg-esds-blue-hover transition-all duration-200 text-left shadow-sm hover:shadow"
            title="Send messages to your customers"
          >
            <PaperAirplaneIcon className="h-8 w-8 mb-3" />
            <h3 className="font-bold text-lg mb-1">Send Messages</h3>
            <p className="text-sm text-white/80">Reach your customers</p>
          </button>

          <button
            onClick={() => navigate('/templates')}
            className="p-6 bg-white border-2 border-esds-border text-wati-text rounded-xl hover:border-esds-blue hover:bg-esds-cloud-light transition-all duration-200 text-left shadow-sm hover:shadow"
            title="Create reusable message templates"
          >
            <MegaphoneIcon className="h-8 w-8 mb-3 text-esds-blue" />
            <h3 className="font-bold text-lg mb-1">Create Template</h3>
            <p className="text-sm text-wati-text-light">Save message formats</p>
          </button>

          <button
            onClick={() => navigate('/contacts')}
            className="p-6 bg-white border-2 border-esds-border text-wati-text rounded-xl hover:border-esds-green hover:bg-green-50 transition-all duration-200 text-left shadow-sm hover:shadow"
            title="Add or import your customers"
          >
            <PlusIcon className="h-8 w-8 mb-3 text-esds-green" />
            <h3 className="font-bold text-lg mb-1">Add Customers</h3>
            <p className="text-sm text-wati-text-light">Import or add manually</p>
          </button>

          <button
            onClick={() => navigate('/reports')}
            className="p-6 bg-white border-2 border-esds-border text-wati-text rounded-xl hover:border-esds-blue hover:bg-esds-cloud-light transition-all duration-200 text-left shadow-sm hover:shadow"
            title="See how your messages are performing"
          >
            <ChartBarIcon className="h-8 w-8 mb-3 text-esds-blue" />
            <h3 className="font-bold text-lg mb-1">View Results</h3>
            <p className="text-sm text-wati-text-light">Check performance</p>
          </button>
        </div>
      </Card>

      {/* Recent Activity Timeline */}
      <Card className="shadow-sm">
        <h2 className="text-xl font-bold text-wati-text mb-6 flex items-center gap-2">
          <ClockIcon className="h-6 w-6 text-esds-blue" />
          Recent Activity
        </h2>
        <div className="space-y-4">
          {recentCampaigns.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <MegaphoneIcon className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No campaigns yet</h3>
              <p className="text-gray-500 mb-4">Create your first campaign to get started!</p>
              <Button
                variant="primary"
                icon={<PlusIcon className="h-5 w-5" />}
                onClick={() => navigate('/campaigns/create')}
              >
                Create Your First Campaign
              </Button>
            </div>
          ) : (
            recentCampaigns.slice(0, 5).map((campaign, index) => (
              <div
                key={campaign.id}
                className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => navigate(`/campaigns/${campaign.id}`)}
              >
                <div className="flex-shrink-0">
                  <div className={clsx(
                    "w-12 h-12 rounded-full flex items-center justify-center",
                    campaign.status === 'COMPLETED' ? 'bg-green-100' :
                    campaign.status === 'RUNNING' ? 'bg-blue-100' :
                    campaign.status === 'SCHEDULED' ? 'bg-yellow-100' :
                    'bg-gray-100'
                  )}>
                    {campaign.status === 'COMPLETED' ? (
                      <CheckCircleIcon className="h-6 w-6 text-green-600" />
                    ) : campaign.status === 'RUNNING' ? (
                      <PaperAirplaneIcon className="h-6 w-6 text-blue-600" />
                    ) : (
                      <ClockIcon className="h-6 w-6 text-yellow-600" />
                    )}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-gray-900 truncate">{campaign.name}</h3>
                    <span className="text-sm text-gray-500">{formatDate(campaign.createdAt)}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    Sent to {campaign.totalRecipients?.toLocaleString() || 0} contacts
                  </p>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-green-600 font-medium">
                      ✓ {campaign.deliveredCount || 0} delivered
                    </span>
                    <span className="text-purple-600 font-medium">
                      👁 {campaign.readCount || 0} read
                    </span>
                    {campaign.failedCount > 0 && (
                      <span className="text-red-600 font-medium">
                        ✗ {campaign.failedCount} failed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Needs Attention */}
      {pendingApprovals > 0 && (
        <Card className="border-l-4 border-l-yellow-500 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <ExclamationTriangleIcon className="h-6 w-6 text-yellow-600" />
            Needs Your Attention
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                <div>
                  <p className="font-medium text-gray-900">{pendingApprovals} {pendingApprovals === 1 ? 'item' : 'items'} awaiting approval</p>
                  <p className="text-sm text-gray-600">Review and approve to start sending</p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/approvals')}
              >
                Review Now
              </Button>
            </div>
          </div>
        </Card>
      )}
        </>
      )}
    </div>
    </>
  )
}

export default Dashboard
