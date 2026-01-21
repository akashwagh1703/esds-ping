import { useState, useEffect } from 'react'
import Card from '../components/Card'
import Button from '../components/Button'
import LoadingSpinner from '../components/LoadingSpinner'
import Toast from '../components/Toast'
import { reportsAPI, campaignsAPI, templatesAPI, messagesAPI } from '../services/api'
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { 
  ChartBarIcon, 
  ArrowDownTrayIcon,
  CalendarIcon 
} from '@heroicons/react/24/outline'

const Reports = () => {
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('7days')
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' })
  
  const [stats, setStats] = useState({
    totalMessages: 0,
    totalCampaigns: 0,
    totalTemplates: 0,
    deliveryRate: 0
  })

  const [messagesTrend, setMessagesTrend] = useState([])
  const [statusDistribution, setStatusDistribution] = useState([])
  const [campaignPerformance, setCampaignPerformance] = useState([])
  const [templateUsage, setTemplateUsage] = useState([])

  useEffect(() => {
    fetchReports()
  }, [dateRange])

  const fetchReports = async () => {
    setLoading(true)
    try {
      // Fetch all data
      const [messagesRes, campaignsRes, templatesRes] = await Promise.all([
        messagesAPI.getAll(),
        campaignsAPI.getAll(),
        templatesAPI.getAll()
      ])

      const messages = messagesRes.data || []
      const campaigns = campaignsRes.data || []
      const templates = templatesRes.data || []

      // Calculate stats
      const delivered = messages.filter(m => m.status === 'DELIVERED' || m.status === 'READ').length
      const deliveryRate = messages.length > 0 ? ((delivered / messages.length) * 100).toFixed(1) : 0

      setStats({
        totalMessages: messages.length,
        totalCampaigns: campaigns.length,
        totalTemplates: templates.length,
        deliveryRate
      })

      // Messages trend (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date()
        date.setDate(date.getDate() - (6 - i))
        return date.toISOString().split('T')[0]
      })

      const trendData = last7Days.map(date => {
        const dayMessages = messages.filter(m => 
          m.createdAt && m.createdAt.startsWith(date)
        )
        return {
          date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          sent: dayMessages.filter(m => m.status === 'SENT').length,
          delivered: dayMessages.filter(m => m.status === 'DELIVERED').length,
          read: dayMessages.filter(m => m.status === 'READ').length,
          failed: dayMessages.filter(m => m.status === 'FAILED').length
        }
      })
      setMessagesTrend(trendData)

      // Status distribution
      const statusData = [
        { name: 'Sent', value: messages.filter(m => m.status === 'SENT').length, color: '#3B82F6' },
        { name: 'Delivered', value: messages.filter(m => m.status === 'DELIVERED').length, color: '#10B981' },
        { name: 'Read', value: messages.filter(m => m.status === 'READ').length, color: '#6366F1' },
        { name: 'Failed', value: messages.filter(m => m.status === 'FAILED').length, color: '#EF4444' },
        { name: 'Pending', value: messages.filter(m => m.status === 'PENDING').length, color: '#F59E0B' }
      ].filter(s => s.value > 0)
      setStatusDistribution(statusData)

      // Campaign performance (top 5)
      const campaignData = campaigns
        .filter(c => c.sentCount > 0)
        .sort((a, b) => b.sentCount - a.sentCount)
        .slice(0, 5)
        .map(c => ({
          name: c.name.length > 20 ? c.name.substring(0, 20) + '...' : c.name,
          sent: c.sentCount || 0,
          delivered: c.deliveredCount || 0,
          failed: c.failedCount || 0
        }))
      setCampaignPerformance(campaignData)

      // Template usage (top 5)
      const templateCounts = {}
      messages.forEach(m => {
        if (m.templateId) {
          templateCounts[m.templateId] = (templateCounts[m.templateId] || 0) + 1
        }
      })

      const templateData = Object.entries(templateCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([templateId, count]) => {
          const template = templates.find(t => t.id === parseInt(templateId))
          return {
            name: template?.name || `Template #${templateId}`,
            usage: count
          }
        })
      setTemplateUsage(templateData)

    } catch (error) {
      console.error('Failed to fetch reports:', error)
      setToast({ show: true, type: 'error', message: 'Failed to load reports' })
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    setToast({ show: true, type: 'info', message: 'Export feature coming soon!' })
  }

  if (loading) {
    return <LoadingSpinner message="Loading reports..." />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-500 mt-1">Track your messaging performance and insights</p>
        </div>
        <div className="flex gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="90days">Last 90 Days</option>
          </select>
          <Button
            variant="outline"
            icon={<ArrowDownTrayIcon className="h-5 w-5" />}
            onClick={handleExport}
          >
            Export
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">{stats.totalMessages}</p>
            <p className="text-sm text-gray-500 mt-1">Total Messages</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">{stats.totalCampaigns}</p>
            <p className="text-sm text-gray-500 mt-1">Campaigns</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">{stats.totalTemplates}</p>
            <p className="text-sm text-gray-500 mt-1">Templates</p>
          </div>
        </Card>
        <Card>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">{stats.deliveryRate}%</p>
            <p className="text-sm text-gray-500 mt-1">Delivery Rate</p>
          </div>
        </Card>
      </div>

      {/* Messages Trend Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Messages Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={messagesTrend}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="sent" stroke="#3B82F6" strokeWidth={2} name="Sent" />
            <Line type="monotone" dataKey="delivered" stroke="#10B981" strokeWidth={2} name="Delivered" />
            <Line type="monotone" dataKey="read" stroke="#6366F1" strokeWidth={2} name="Read" />
            <Line type="monotone" dataKey="failed" stroke="#EF4444" strokeWidth={2} name="Failed" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Message Status Distribution</h3>
          {statusDistribution.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </Card>

        {/* Template Usage */}
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Templates</h3>
          {templateUsage.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={templateUsage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="usage" fill="#8B5CF6" name="Messages Sent" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </Card>
      </div>

      {/* Campaign Performance */}
      {campaignPerformance.length > 0 && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={campaignPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="sent" fill="#3B82F6" name="Sent" />
              <Bar dataKey="delivered" fill="#10B981" name="Delivered" />
              <Bar dataKey="failed" fill="#EF4444" name="Failed" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      <Toast
        show={toast.show}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  )
}

export default Reports
