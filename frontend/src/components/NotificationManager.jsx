import { useEffect, useRef } from 'react'
import useStore from '../store/useStore'
import { requestAPI, detectAPI } from '../services/api'
import axios from 'axios'

export default function NotificationManager() {
  const { user, token } = useStore()
  const previousStatuses = useRef({})
  const prevExpertQueueLength = useRef(0)

  useEffect(() => {
    if (!user || !token) return

    let mounted = true

    const poll = async () => {
      try {
        let currentReqs = []
        
        if (user.role === 'admin') {
          // Admin polls all requests
          const res = await axios.get('http://localhost:8080/api/admin/requests', {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          currentReqs = res.data.requests || []
        } else if (user.role === 'farmer') {
          // Farmer polls their history
          const res = await requestAPI.getUserRequests()
          currentReqs = res.data.requests || []
        } else if (user.role === 'expert') {
          // Expert polls expert queue
          const res = await detectAPI.expertQueue()
          const newReqs = res.data.requests || []
          
          if (mounted && newReqs.length > prevExpertQueueLength.current && prevExpertQueueLength.current !== 0) {
             const n = newReqs[0]
             showNotification('New Consultation Request', `${n.predicted_disease} case needs expert attention!`)
          }
          prevExpertQueueLength.current = newReqs.length
          return // Experts don't need the individual status change loop below
        }

        if (!mounted) return

        currentReqs.forEach(req => {
          const prevStatus = previousStatuses.current[req.ID]
          const currentStatus = req.status

          if (prevStatus && prevStatus !== currentStatus) {
            // Status changed!
            if (user.role === 'farmer') {
              if (currentStatus === 'expert_accepted') {
                showNotification('Consultation Accepted', `An expert has accepted your request for ${req.predicted_disease || 'crop'}.`)
              } else if (currentStatus === 'resolved') {
                showNotification('Consultation Resolved', `An expert has resolved your request for ${req.predicted_disease || 'crop'}.`)
              }
            } else if (user.role === 'admin') {
              if (currentStatus === 'resolved') {
                showNotification('Case Resolved', `Case #${req.ID} (${req.predicted_disease}) has been resolved by an expert.`)
              }
            }
          }

          // Update ref
          previousStatuses.current[req.ID] = currentStatus
        })
      } catch (err) {
        console.error('Notification polling error:', err)
      }
    }

    // Initial fetch to populate previousStatuses without notifying
    poll()

    // Poll every 10 seconds
    const intervalId = setInterval(poll, 10000)

    return () => {
      mounted = false
      clearInterval(intervalId)
    }
  }, [user, token])

  const showNotification = (title, body) => {
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body })
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            new Notification(title, { body })
          }
        })
      }
    }
  }

  return null // This component doesn't render anything
}
