import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Card from '../components/Card'
import Button from '../components/Button'
import Badge from '../components/Badge'
import {
  ServerIcon,
  CpuChipIcon,
  CircleStackIcon,
  ClockIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  BoltIcon,
  CloudIcon,
  SignalIcon
} from '@heroicons/react/24/outline'
import clsx from 'clsx'

const MicroservicesDashboard = () => {
  const navigate = useNavigate()
  const [services, setServices] = useState([])
  const [metrics, setMetrics] = useState({})
  const [loading, setLoading] = useState(true)
  const [autoRefresh, setAutoRefresh] = useState(true)

  useEffect(() => {
    fetchServiceData()
    const interval = autoRefresh ? setInterval(fetchServiceData, 5000) : null
    return () => interval && clearInterval(interval)
  }, [autoRefresh])

  const fetchServiceData = async () => {
    // Simulated data - replace with real API calls
    setServices([
      {
        id: 1,
        name: 'API Gateway',
        status: 'healthy',
        uptime: 99.9,
        responseTime: 45,
        requests: 15234,
        errors: 12,
        cpu: 34,
        memory: 62,
        instances: 3,
        version: 'v2.1.0'
      },
      {
        id: 2,
        name: 'WhatsApp Service',
        status: 'healthy',
        uptime: 99.8,
        responseTime: 120,
        requests: 8456,
        errors: 5,
        cpu: 45,
        memory: 58,
        instances: 2,
        version: 'v1.5.2'
      },
      {
        id: 3,
        name: 'Campaign Service',
        status: 'warning',
        uptime: 98.5,
        responseTime: 230,
        requests: 3421,
        errors: 45,
        cpu: 78,
        memory: 82,
        instances: 2,
        version: 'v1.3.1'
      },
      {
        id: 4,
        name: 'Template Service',
        status: 'healthy',
        uptime: 99.9,
        responseTime: 35,
        requests: 5678,
        errors: 2,
        cpu: 28,
        memory: 45,
        instances: 2,
        version: 'v1.2.0'
      },
      {
        id: 5,
        name: 'Contact Service',
        status: 'healthy',
        uptime: 99.7,
        responseTime: 55,
        requests: 12345,
        errors: 8,
        cpu: 42,
        memory: 55,
        instances: 3,
        version: 'v1.4.3'
      },
      {
        id: 6,
        name: 'Analytics Service',
        status: 'healthy',
        uptime: 99.6,
        responseTime: 180,
        requests: 2134,
        errors: 3,
        cpu: 52,
        memory: 68,
        instances: 2,
        version: 'v1.1.5'
      },
      {
        id: 7,
        name: 'Notification Service',
        status: 'healthy',
        uptime: 99.8,
        responseTime: 25,
        requests: 9876,
        errors: 4,
        cpu: 31,
        memory: 48,
        instances: 2,
        version: 'v1.0.8'
      },
      {
        id: 8,
        name: 'Database Service',
        status: 'healthy',
        uptime: 99.99,
        responseTime: 15,
        requests: 45678,
        errors: 1,
        cpu: 55,
        memory: 72,
        instances: 1,
        version: 'PostgreSQL 14'
      }
    ])

    setMetrics({
      totalRequests: 102822,
      avgResponseTime: 88,
      errorRate: 0.08,
      activeInstances: 17,
      totalUptime: 99.6
    })

    setLoading(false)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'healthy': return 'green'
      case 'warning': return 'yellow'
      case 'critical': return 'red'
      default: return 'gray'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'healthy': return <CheckCircleIcon className="h-5 w-5" />
      case 'warning': return <ExclamationTriangleIcon className="h-5 w-5" />
      case 'critical': return <XCircleIcon className="h-5 w-5" />
      default: return <CircleStackIcon className="h-5 w-5" />
    }
  }

  const healthyServices = services.filter(s => s.status === 'healthy').length
  const warningServices = services.filter(s => s.status === 'warning').length
  const criticalServices = services.filter(s => s.status === 'critical').length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <ServerIcon className="h-8 w-8 text-blue-600" />
            Microservices Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Real-time monitoring and health status</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={autoRefresh ? 'primary' : 'outline'}
            size="sm"
            icon={<ArrowPathIcon className={clsx("h-5 w-5", autoRefresh && "animate-spin")} />}
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            {autoRefresh ? 'Auto-Refresh ON' : 'Auto-Refresh OFF'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<ArrowPathIcon className="h-5 w-5" />}
            onClick={fetchServiceData}
          >
            Refresh Now
          </Button>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">Total Requests</p>
              <p className="text-3xl font-bold">{metrics.totalRequests?.toLocaleString()}</p>
              <p className="text-blue-100 text-xs mt-2">Last 24 hours</p>
            </div>
            <ChartBarIcon className="h-8 w-8 text-blue-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Avg Response</p>
              <p className="text-3xl font-bold">{metrics.avgResponseTime}ms</p>
              <p className="text-green-100 text-xs mt-2">System-wide</p>
            </div>
            <BoltIcon className="h-8 w-8 text-green-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">Error Rate</p>
              <p className="text-3xl font-bold">{metrics.errorRate}%</p>
              <p className="text-purple-100 text-xs mt-2">Below threshold</p>
            </div>
            <ExclamationTriangleIcon className="h-8 w-8 text-purple-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-indigo-100 text-sm mb-1">Active Instances</p>
              <p className="text-3xl font-bold">{metrics.activeInstances}</p>
              <p className="text-indigo-100 text-xs mt-2">Running now</p>
            </div>
            <CloudIcon className="h-8 w-8 text-indigo-200" />
          </div>
        </Card>

        <Card className="bg-gradient-to-br from-teal-500 to-teal-600 text-white">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-teal-100 text-sm mb-1">System Uptime</p>
              <p className="text-3xl font-bold">{metrics.totalUptime}%</p>
              <p className="text-teal-100 text-xs mt-2">Last 30 days</p>
            </div>
            <SignalIcon className="h-8 w-8 text-teal-200" />
          </div>
        </Card>
      </div>

      {/* Service Health Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Healthy Services</p>
              <p className="text-3xl font-bold text-green-600">{healthyServices}</p>
            </div>
            <CheckCircleIcon className="h-12 w-12 text-green-500" />
          </div>
        </Card>

        <Card className="border-l-4 border-l-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Warning Services</p>
              <p className="text-3xl font-bold text-yellow-600">{warningServices}</p>
            </div>
            <ExclamationTriangleIcon className="h-12 w-12 text-yellow-500" />
          </div>
        </Card>

        <Card className="border-l-4 border-l-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-1">Critical Services</p>
              <p className="text-3xl font-bold text-red-600">{criticalServices}</p>
            </div>
            <XCircleIcon className="h-12 w-12 text-red-500" />
          </div>
        </Card>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {services.map((service) => (
          <Card key={service.id} className="hover:shadow-lg transition-shadow">
            <div className="space-y-4">
              {/* Service Header */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "p-3 rounded-lg",
                    service.status === 'healthy' ? 'bg-green-100' :
                    service.status === 'warning' ? 'bg-yellow-100' :
                    'bg-red-100'
                  )}>
                    <ServerIcon className={clsx(
                      "h-6 w-6",
                      service.status === 'healthy' ? 'text-green-600' :
                      service.status === 'warning' ? 'text-yellow-600' :
                      'text-red-600'
                    )} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                    <p className="text-sm text-gray-500">{service.version}</p>
                  </div>
                </div>
                <Badge variant={getStatusColor(service.status)} className="flex items-center gap-1">
                  {getStatusIcon(service.status)}
                  {service.status.toUpperCase()}
                </Badge>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <ClockIcon className="h-4 w-4 text-gray-500" />
                    <p className="text-xs text-gray-600">Response Time</p>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{service.responseTime}ms</p>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <ChartBarIcon className="h-4 w-4 text-gray-500" />
                    <p className="text-xs text-gray-600">Requests</p>
                  </div>
                  <p className="text-xl font-bold text-gray-900">{service.requests.toLocaleString()}</p>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <CpuChipIcon className="h-4 w-4 text-gray-500" />
                    <p className="text-xs text-gray-600">CPU Usage</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-bold text-gray-900">{service.cpu}%</p>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={clsx(
                          "h-2 rounded-full transition-all",
                          service.cpu > 80 ? 'bg-red-500' :
                          service.cpu > 60 ? 'bg-yellow-500' :
                          'bg-green-500'
                        )}
                        style={{ width: `${service.cpu}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <CircleStackIcon className="h-4 w-4 text-gray-500" />
                    <p className="text-xs text-gray-600">Memory</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className="text-xl font-bold text-gray-900">{service.memory}%</p>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={clsx(
                          "h-2 rounded-full transition-all",
                          service.memory > 80 ? 'bg-red-500' :
                          service.memory > 60 ? 'bg-yellow-500' :
                          'bg-blue-500'
                        )}
                        style={{ width: `${service.memory}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Stats */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-gray-600">
                    Uptime: <span className="font-semibold text-gray-900">{service.uptime}%</span>
                  </span>
                  <span className="text-gray-600">
                    Errors: <span className="font-semibold text-red-600">{service.errors}</span>
                  </span>
                  <span className="text-gray-600">
                    Instances: <span className="font-semibold text-blue-600">{service.instances}</span>
                  </span>
                </div>
                <Button variant="ghost" size="sm">
                  View Details
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default MicroservicesDashboard
