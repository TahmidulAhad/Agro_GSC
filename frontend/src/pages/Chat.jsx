import { useState, useEffect, useRef } from 'react'
import useStore from '../store/useStore'
import { useParams, useNavigate } from 'react-router-dom'
import { requestAPI, detectAPI, getWsUrl } from '../services/api'

export default function Chat() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const { user, lang, token } = useStore()
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [request, setRequest] = useState(null)
  const [otherParticipant, setOtherParticipant] = useState(null)
  const [ws, setWs] = useState(null)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const messagesEndRef = useRef(null)

  const t = {
    en: {
      title: "Expert Consultation Chat",
      farmerId: "Farmer ID",
      expertId: "Expert ID",
      status: "Status",
      enterMessage: "Type your message...",
      send: "Send",
      loading: "Loading chat...",
      error: "Error loading chat",
      requestNotFound: "Request not found",
      newMessage: "New message from",
      notifications: "Enable Notifications"
    },
    bn: {
      title: "বিশেষজ্ঞ পরামর্শ চ্যাট",
      farmerId: "কৃষক ID",
      expertId: "বিশেষজ্ঞ ID",
      status: "অবস্থা",
      enterMessage: "আপনার বার্তা টাইপ করুন...",
      send: "পাঠান",
      loading: "চ্যাট লোড হচ্ছে...",
      error: "চ্যাট লোড করতে ত্রুটি",
      requestNotFound: "রিকোয়েস্ট পাওয়া যাইনি",
      newMessage: "নতুন বার্তা থেকে",
      notifications: "বিজ্ঞপ্তি সক্ষম করুন"
    }
  }[lang]

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Load request details
  useEffect(() => {
    const loadRequest = async () => {
      try {
        setLoading(true)
        const isExpert = user?.role === 'expert'
        // For experts, use expertHistory (returns all assigned requests including resolved)
        // instead of expertQueue (which only returns expert_needed/expert_accepted)
        const res = isExpert ? await detectAPI.expertHistory() : await requestAPI.getUserRequests()
        const foundRequest = res.data.requests?.find(r => r.ID == requestId)
        
        if (!foundRequest) {
          setLoading(false)
          return
        }

        setRequest(foundRequest)

        // Determine other participant
        const other = isExpert ? foundRequest.user : null // In this system we only know the Farmer (User)
        setOtherParticipant(other)
        setLoading(false)
      } catch (err) {
        console.error('Error loading request:', err)
        setLoading(false)
      }
    }

    loadRequest()
  }, [requestId, user])

  // WebSocket connection
  useEffect(() => {
    if (!user || !requestId || !token) return
    // Don't open WS for resolved requests — chat is read-only
    if (request?.status === 'resolved') return

    const wsUrl = getWsUrl(requestId)

    try {
      const websocket = new WebSocket(wsUrl)

      websocket.onopen = () => {
        console.log('✅ Chat connected')
      }

      websocket.onmessage = (event) => {
        const data = JSON.parse(event.data)

        if (data.type === 'history') {
          setMessages(prev => [...prev, {
            id: Math.random(),
            message: data.message,
            sender_name: data.sender_name,
            timestamp: new Date(data.timestamp)
          }])
        } else if (data.type === 'message') {
          const newMsg = {
            id: Math.random(),
            message: data.message,
            sender_name: data.sender_name,
            timestamp: data.timestamp
          }
          setMessages(prev => [...prev, newMsg])

          // Show notification
          if (data.sender_name !== user?.name && notificationsEnabled) {
            showNotification(data.sender_name, data.message)
          }
        }
      }

      websocket.onerror = (error) => {
        console.error('❌ WebSocket error:', error)
      }

      websocket.onclose = () => {
        console.log('Chat disconnected')
      }

      setWs(websocket)

      return () => {
        if (websocket) {
          websocket.close()
        }
      }
    } catch (err) {
      console.error('Failed to connect to chat:', err)
    }
  }, [user, requestId, notificationsEnabled, request?.status])

  // Send message
  const handleSendMessage = () => {
    if (!newMessage.trim() || !ws || ws.readyState !== WebSocket.OPEN) return

    ws.send(JSON.stringify({ message: newMessage }))
    setNewMessage('')
  }

  // Show browser notification
  const showNotification = (senderName, message) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(`${t.newMessage} ${senderName}`, {
        body: message,
        icon: '/agro-icon.png',
        tag: 'chat-notification'
      })
    }
  }

  // Request notification permission
  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      alert('This browser does not support desktop notification')
      return
    }
    if (Notification.permission === 'default') {
      const permission = await Notification.requestPermission()
      setNotificationsEnabled(permission === 'granted')
    } else if (Notification.permission === 'granted') {
      setNotificationsEnabled(prev => !prev)
    } else {
      alert('Notifications are blocked by your browser settings.')
    }
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 rounded-full border-4 border-primary-100 border-t-primary-600 animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">{t.loading}</p>
        </div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <span className="text-6xl mb-4 block">😕</span>
          <p className="text-gray-600 font-semibold text-lg">{t.requestNotFound}</p>
          <button 
            onClick={() => navigate('/history')}
            className="mt-6 px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
          >
            {lang === 'en' ? 'Go Back' : 'ফিরে যান'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 print:hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-900 to-emerald-800 text-white p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black mb-4">{t.title}</h1>
            <div className="grid grid-cols-3 gap-8 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-xl">👨</span>
                <div>
                  <p className="text-primary-200 text-xs uppercase tracking-widest font-black">{t.farmerId}</p>
                  <p className="font-black text-base">{request.user?.name || 'Loading...'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl">👨‍🔬</span>
                <div>
                  <p className="text-primary-200 text-xs uppercase tracking-widest font-black">{t.expertId}</p>
                  <p className="font-black text-base">{request.expert?.name || request.expert_id ? 'Expert assigned' : 'Waiting...'}</p>
                </div>
              </div>
              <div>
                <p className="text-primary-200 text-xs uppercase tracking-widest font-black">{t.status}</p>
                <p className="font-black text-base uppercase">{request.status}</p>
              </div>
            </div>
          </div>
          <button
            onClick={requestNotificationPermission}
            className={`p-3 rounded-full transition-all ${notificationsEnabled ? 'bg-white/20 animate-pulse' : 'bg-white/10'} hover:bg-white/30`}
            title={t.notifications}
          >
            🔔
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto max-w-4xl mx-auto w-full p-8 space-y-4 bg-white">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-center opacity-40">
            <div>
              <span className="text-6xl block mb-4">💬</span>
              <p className="text-gray-500 font-semibold">
                {lang === 'en' ? 'No messages yet. Start the conversation!' : 'এখনো কোনো বার্তা নেই। কথোপকথন শুরু করুন!'}
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isFarmer = msg.sender_name === request.user?.name
            const isExpert = msg.sender_name === request.expert?.name
            const isSelf = msg.sender_name === user?.name
            
            return (
              <div
                key={msg.id}
                className={`flex ${isSelf ? 'justify-end' : 'justify-start'} animate-fade`}
              >
                <div className={`flex ${isSelf ? 'flex-row-reverse' : 'flex-row'} gap-3 max-w-2xl`}>
                  {/* Avatar */}
                  <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-black text-white text-sm ${
                    isSelf ? 'bg-primary-600' : 'bg-gray-400'
                  }`}>
                    {isFarmer ? '👨' : '👨‍🔬'}
                  </div>

                  {/* Message Bubble */}
                  <div className="flex flex-col">
                    {/* Sender Name */}
                    <p className={`text-xs font-black uppercase tracking-widest mb-1 ${
                      isSelf ? 'text-right text-primary-700' : 'text-gray-600'
                    }`}>
                      {isFarmer && `👨 Farmer: ${msg.sender_name}`}
                      {isExpert && `👨‍🔬 Expert: ${msg.sender_name}`}
                      {!isFarmer && !isExpert && msg.sender_name}
                    </p>

                    {/* Bubble */}
                    <div
                      className={`px-5 py-4 rounded-2xl shadow-sm border ${
                        isSelf
                          ? 'bg-primary-600 text-white rounded-br-none border-primary-500'
                          : 'bg-gray-100 text-gray-900 rounded-bl-none border-gray-200'
                      }`}
                    >
                      <p className="text-sm leading-relaxed break-words font-medium">{msg.message}</p>
                    </div>

                    {/* Timestamp */}
                    <p className={`text-xs font-bold mt-1 ${
                      isSelf ? 'text-right text-gray-400' : 'text-gray-400'
                    }`}>
                      {new Date(msg.timestamp).toLocaleTimeString(lang === 'en' ? 'en-US' : 'bn-BD', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true
                      })}
                    </p>
                  </div>
                </div>
              </div>
            )
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-6 shadow-lg">
        <div className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={request.status === 'expert_accepted' ? t.enterMessage : (lang === 'en' ? 'Chat disabled until accepted or after resolution' : 'গ্রহণ বা সমাধানের পরে চ্যাট নিষ্ক্রিয়')}
            disabled={request.status !== 'expert_accepted'}
            className="flex-1 px-5 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-600 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
          />
          <button
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || request.status !== 'expert_accepted'}
            className="px-8 py-3 bg-primary-600 text-white font-bold rounded-full hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg"
          >
            {t.send}
          </button>
        </div>
      </div>
    </div>
  )
}
