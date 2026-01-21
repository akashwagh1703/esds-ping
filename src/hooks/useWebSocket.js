import { useEffect, useRef, useState } from 'react'
import io from 'socket.io-client'

const useWebSocket = (url) => {
  const [isConnected, setIsConnected] = useState(false)
  const [lastMessage, setLastMessage] = useState(null)
  const socketRef = useRef(null)

  useEffect(() => {
    // Connect to WebSocket server
    socketRef.current = io(url || 'http://localhost:5000', {
      transports: ['websocket'],
      auth: {
        token: localStorage.getItem('authToken')
      }
    })

    socketRef.current.on('connect', () => {
      console.log('WebSocket connected')
      setIsConnected(true)
    })

    socketRef.current.on('disconnect', () => {
      console.log('WebSocket disconnected')
      setIsConnected(false)
    })

    socketRef.current.on('message', (data) => {
      setLastMessage(data)
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [url])

  const sendMessage = (event, data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data)
    }
  }

  const on = (event, callback) => {
    if (socketRef.current) {
      socketRef.current.on(event, callback)
    }
  }

  const off = (event) => {
    if (socketRef.current) {
      socketRef.current.off(event)
    }
  }

  return { isConnected, lastMessage, sendMessage, on, off }
}

export default useWebSocket
