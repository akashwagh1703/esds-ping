import { format, parseISO, formatDistanceToNow as fnsFormatDistanceToNow } from 'date-fns'

export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  if (!date) return 'N/A'
  try {
    const parsedDate = typeof date === 'string' ? parseISO(date) : date
    return format(parsedDate, formatStr)
  } catch (error) {
    return 'Invalid Date'
  }
}

export const formatDateTime = (date) => {
  return formatDate(date, 'MMM dd, yyyy HH:mm')
}

export const formatDistanceToNow = (date) => {
  if (!date) return 'N/A'
  try {
    const parsedDate = typeof date === 'string' ? parseISO(date) : date
    return fnsFormatDistanceToNow(parsedDate, { addSuffix: true })
  } catch (error) {
    return 'Invalid Date'
  }
}

export const formatPhoneNumber = (phone) => {
  if (!phone) return 'N/A'
  return phone.replace(/(\+\d{2})(\d{10})/, '$1 $2')
}

export const validatePhoneNumber = (phone) => {
  const phoneRegex = /^\+91[6-9]\d{9}$/
  return phoneRegex.test(phone)
}

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const getStatusColor = (status) => {
  const statusColors = {
    DRAFT: 'gray',
    REVIEW: 'yellow',
    APPROVED: 'blue',
    SCHEDULED: 'indigo',
    SENT: 'purple',
    COMPLETED: 'green',
    FAILED: 'red',
    REJECTED: 'red',
    PENDING: 'yellow',
    active: 'green',
    disabled: 'red',
    'opted-in': 'green',
    'opted-out': 'red'
  }
  return statusColors[status] || 'gray'
}

export const calculatePercentage = (value, total) => {
  if (!total) return 0
  return ((value / total) * 100).toFixed(1)
}

export const truncateText = (text, maxLength = 50) => {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

export const debounce = (func, wait = 300) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export const downloadCSV = (data, filename) => {
  const csvContent = arrayToCSV(data)
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', filename)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

const arrayToCSV = (data) => {
  if (!data || data.length === 0) return ''
  const headers = Object.keys(data[0])
  const csvRows = []
  csvRows.push(headers.join(','))
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header]
      return `"${value}"`
    })
    csvRows.push(values.join(','))
  }
  return csvRows.join('\n')
}
