import { useState, useEffect, useRef } from 'react'
import { detectAPI, getWsUrl } from '../services/api'
import useStore from '../store/useStore'
import { useNavigate } from 'react-router-dom'

export default function ExpertDashboard() {
  const [queue, setQueue] = useState([])
  const [selectedReq, setSelectedReq] = useState(null)
  const [messages, setMessages] = useState([])
   const [historyOpen, setHistoryOpen] = useState(false)
   const [historyList, setHistoryList] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const { user, lang } = useStore()
  const navigate = useNavigate()
  const ws = useRef(null)
  const chatEndRef = useRef(null)

  useEffect(() => {
      let mounted = true
      const load = async () => {
         try {
            const res = await detectAPI.expertQueue()
            if (!mounted) return
            setQueue(res.data.requests)
         } catch (err) {
            console.error(err)
         } finally {
            if (mounted) setLoading(false)
         }
      }
      load()
      // Poll for new requests every 10s and notify
      let prevCount = 0
      const poll = setInterval(async () => {
         try {
            const res = await detectAPI.expertQueue()
            const newReqs = res.data.requests || []
            if (mounted) setQueue(newReqs)
         } catch (e) {
            console.error('Polling error', e)
         }
      }, 10000)

      return () => { mounted = false; clearInterval(poll) }
  }, [])

  useEffect(() => {
      if (selectedReq) {
         // If resolved, don't open WS - show as read-only
         if (selectedReq.status === 'resolved') {
            setMessages([])
            return
         }
         // Only open WS if the expert has accepted it
         if (selectedReq.status !== 'expert_accepted') {
            setMessages([])
            return
         }
         // If the request is assigned to another expert, do not open WS
         const assignedId = Number(selectedReq.expert_id || selectedReq.ExpertID || 0)
         const myId = Number(user?.ID || user?.id || 0)
         if (assignedId && assignedId !== myId) {
            setMessages([])
            return
         }
         setMessages([])
         ws.current = new WebSocket(getWsUrl(selectedReq.ID))
         ws.current.onopen = () => {
            console.log('✅ Expert chat connected for request', selectedReq.ID)
         }
         ws.current.onmessage = (e) => {
            const data = JSON.parse(e.data)
            if (data.type === 'message' || data.type === 'history') {
               setMessages(prev => [...prev, data])
            }
         }
         ws.current.onerror = (err) => {
            console.error('❌ Expert chat WebSocket error for request', selectedReq.ID, err)
         }
         ws.current.onclose = () => {
            console.log('Expert chat disconnected for request', selectedReq.ID)
         }
         return () => ws.current?.close()
      }
  }, [selectedReq])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = (e) => {
    e.preventDefault()
    if (!input || !ws.current || ws.current.readyState !== WebSocket.OPEN) return
    ws.current.send(JSON.stringify({ message: input }))
    setInput('')
  }

  const resolveRequest = async () => {
    if (!selectedReq) return
    let notes = prompt("Expert Notes (e.g. Diagnosis adjustment):")
    let treatment = prompt("Revised Treatment Recommendation:")
    
    // If the user clicks Cancel, the value is null. Let's gracefully handle it or provide defaults.
    if (notes === null || treatment === null) {
      alert("Resolution cancelled.")
      return
    }
    
    // Fallbacks if left empty
    if (!notes.trim()) notes = "No additional notes provided."
    if (!treatment.trim()) treatment = "Please follow the standard treatment guidelines for this disease."

    try {
      await detectAPI.resolve(selectedReq.ID, { expert_notes: notes, treatment })
      setQueue(queue.filter(q => q.ID !== selectedReq.ID))
      setSelectedReq(null)
      alert("Resolution submitted successfully.")
    } catch (err) {
      alert("Failed to resolve.")
      console.error(err)
    }
  }

   const acceptRequest = async (req) => {
      try {
         const res = await detectAPI.accept(req.ID)
         // remove from queue and mark as assigned locally
         // mark the request as assigned in the local queue so it remains visible
         const myId = Number(user?.ID || user?.id || 0)
         setQueue(prev => prev.map(q => q.ID === req.ID ? { ...q, expert_id: myId, status: 'expert_accepted' } : q))
         setSelectedReq({ ...req, expert_id: myId, status: 'expert_accepted' })
         alert('Request accepted. You may now consult with the farmer.')
      } catch (err) {
         console.error('Accept error', err)
         alert(err.response?.data?.error || 'Failed to accept request')
      }
   }

  const t = {
    en: {
      title: "Expert Dashboard",
      queue: "Pending Consultation Queue",
      select: "Select a case to begin consultation",
      patient: "Farmer",
      crop: "Crop",
      disease: "AI Guess",
      confidence: "AI Confidence",
      chat: "Consultation Room",
      resolve: "Resolve Case",
      send: "Send"
    },
    bn: {
      title: "বিশেষজ্ঞ ড্যাশবোর্ড",
      queue: "পেন্ডিং কনসালটেশন কিউ",
      select: "পরামর্শ শুরু করতে একটি কেস নির্বাচন করুন",
      patient: "কৃষক",
      crop: "ফসল",
      disease: "এআই অনুমান",
      confidence: "এআই নির্ভুলতা",
      chat: "পরামর্শ কক্ষ",
      resolve: "সমাধান দিন",
      send: "পাঠান"
    }
  }[lang]

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-fade">
      <header className="mb-10">
        <h1 className="text-3xl font-black text-gray-900 mb-1">{t.title}</h1>
        <p className="text-amber-600 font-bold uppercase tracking-widest text-[10px] flex items-center gap-2">
           <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
           Expert Portal Active
        </p>
        <div className="mt-3">
           <button onClick={async () => {
              setHistoryOpen(!historyOpen)
              if (!historyOpen) {
                 try {
                    const res = await detectAPI.expertHistory()
                    setHistoryList(res.data.requests || [])
                 } catch (e) { console.error('Failed to load history', e) }
              }
           }} className="btn-ghost text-sm">{historyOpen ? (lang==='en'?'Hide History':'ইতিহাস লুকাও') : (lang==='en'?'Show History':'ইতিহাস দেখাও')}</button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 min-h-[70vh]">
        {/* Queue Side */}
        <div className="lg:col-span-4 space-y-4">
           <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest px-2">{t.queue}</h2>
          {historyOpen && (
            <div className="p-3 bg-white rounded-2xl border max-h-[40vh] overflow-y-auto mb-4">
               <h3 className="text-sm font-black mb-2">{lang==='en'?'Your History':'আপনার ইতিহাস'}</h3>
               {historyList.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No past cases.</p>
               ) : historyList.map(h => (
                  <div key={h.ID} className="p-3 mb-2 rounded-lg border bg-gray-50 cursor-pointer" onClick={() => setSelectedReq(h)}>
                     <div className="flex justify-between items-center">
                        <div>
                           <p className="font-bold text-sm">{h.predicted_disease}</p>
                           <p className="text-[10px] text-gray-500">{h.user?.name} • {new Date(h.CreatedAt).toLocaleDateString()}</p>
                        </div>
                        <div>
                           <span className={`text-[10px] font-black uppercase px-2 py-1 rounded-full ${h.status==='resolved'? 'bg-primary-100 text-primary-800 border border-primary-300' : 'bg-gray-100'}`}>{h.status}</span>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
          )}
                <div className="space-y-3 overflow-y-auto max-h-[65vh] pr-2 custom-scrollbar">
                     {loading ? (
                        [1,2,3].map(i => <div key={i} className="h-24 bg-gray-100 animate-pulse rounded-2xl"></div>)
                     ) : (
                        queue.length > 0 ? (
                           queue.map((req) => (
                              <div 
                                 key={req.ID} 
                                 onClick={() => setSelectedReq(req)}
                                 className={`p-4 rounded-2xl border cursor-pointer transition-all ${selectedReq?.ID === req.ID ? 'border-primary-600 bg-primary-50 shadow-md' : 'bg-white border-gray-100 hover:border-primary-200'}`}
                              >
                                 <div className="flex justify-between items-start mb-2">
                                    <p className="font-black text-gray-800 text-sm leading-none">{lang === 'en' ? req.predicted_disease : req.bangla_disease}</p>
                                    <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">{req.confidence}%</span>
                                 </div>
                                 <div className="flex items-center justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <span>👤 {req.user?.name}</span>
                                    <span>🕒 {new Date(req.CreatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                 </div>
                                 <div className="mt-3 flex items-center gap-2">
                                    {!req.expert_id ? (
                                       <button onClick={(e) => { e.stopPropagation(); acceptRequest(req) }} className="btn-primary !py-1 px-3 text-[10px] font-black uppercase">Accept</button>
                                    ) : (
                                       <span className="text-[10px] font-black uppercase px-2 py-1 rounded-full bg-gray-100">Assigned</span>
                                    )}
                                 </div>
                              </div>
                           ))
                        ) : (
                           <div className="p-8 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-100 text-gray-400 text-sm italic">No pending cases.</div>
                        )
                     )}
                </div>
        </div>

        {/* Workspace Side */}
        <div className="lg:col-span-8">
                {selectedReq ? (
              <div className="h-full flex flex-col gap-6">
                 {/* Top Summary */}
                 <div className="card !p-6 flex flex-col md:flex-row items-center gap-6 animate-slide">
                    <img src={selectedReq.image_url} className="w-24 h-24 rounded-xl object-cover bg-gray-50 border border-gray-100" />
                    <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
                       <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.patient}</p>
                          <p className="text-sm font-bold">{selectedReq.user?.name}</p>
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.crop}</p>
                          <p className="text-sm font-bold">{selectedReq.crop?.name}</p>
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.disease}</p>
                          <p className="text-xs font-bold text-primary-700">{selectedReq.predicted_disease}</p>
                       </div>
                                  <div className="flex flex-col justify-center">
                                       {
                                          // If assigned to another expert, show locked state
                                          (Number(selectedReq.expert_id || selectedReq.ExpertID || 0) && Number(user?.ID || user?.id || 0) !== Number(selectedReq.expert_id || selectedReq.ExpertID || 0)) ? (
                                             <span className="text-xs font-black text-red-600">Assigned to another expert</span>
                                          ) : (
                                             <button onClick={resolveRequest} className="btn-amber !py-2 !text-[10px] font-black uppercase tracking-widest">{t.resolve}</button>
                                          )
                                       }
                                  </div>
                    </div>
                 </div>

                 {/* Chat Area */}
                 <div className="card !p-0 flex flex-col flex-1 overflow-hidden shadow-lift border border-gray-100">
                    <div className="bg-gray-50 p-4 border-b border-gray-100 flex items-center justify-between">
                       <h3 className="text-xs font-black text-gray-500 uppercase tracking-widest flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span> {t.chat}
                       </h3>
                                  <button 
                                     onClick={() => navigate(`/chat/${selectedReq.ID}`)}
                                     disabled={Number(selectedReq.expert_id || selectedReq.ExpertID || 0) && Number(selectedReq.expert_id || selectedReq.ExpertID || 0) !== Number(user?.ID || user?.id || 0)}
                                     className="text-[10px] font-black bg-primary-600 text-white px-3 py-1.5 rounded-lg hover:bg-primary-700 transition uppercase disabled:opacity-50"
                                  >
                                     💬 Full Screen
                                  </button>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 space-y-4 max-h-[40vh]">
                       {messages.map((m, i) => (
                          <div key={i} className={`flex flex-col ${m.sender_name === user.name ? 'items-end' : 'items-start'}`}>
                             <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${m.sender_name === user.name ? 'bg-primary-700 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'}`}>
                                <p className="text-[8px] font-black opacity-60 uppercase mb-1">{m.sender_name}</p>
                                <p className="font-medium">{m.message}</p>
                             </div>
                             <span className="text-[8px] font-bold text-gray-300 uppercase mt-1 px-1">
                                {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                             </span>
                          </div>
                       ))}
                       <div ref={chatEndRef} />
                    </div>

                    <form onSubmit={sendMessage} className="p-4 bg-gray-50 border-t border-gray-100 flex gap-4">
                       <input 
                         type="text" 
                         className="input bg-white !py-4 disabled:opacity-50 disabled:bg-gray-100" 
                         placeholder={selectedReq.status === 'resolved' ? (lang === 'en' ? 'Chat is disabled (Resolved)' : 'চ্যাট নিষ্ক্রিয় (সমাধানকৃত)') : (lang === 'en' ? 'Type advice here...' : 'পরামর্শ লিখুন...')} 
                         value={input}
                         onChange={(e) => setInput(e.target.value)}
                         disabled={selectedReq.status !== 'expert_accepted' || (Number(selectedReq.expert_id || selectedReq.ExpertID || 0) && Number(selectedReq.expert_id || selectedReq.ExpertID || 0) !== Number(user?.ID || user?.id || 0))}
                       />
                       <button type="submit" disabled={selectedReq.status !== 'expert_accepted'} className="btn-primary !px-6 !py-4 font-black tracking-widest uppercase text-xs disabled:opacity-50 disabled:cursor-not-allowed">{t.send}</button>
                    </form>
                 </div>
              </div>
           ) : (
              <div className="h-full border-4 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center p-20 text-center opacity-40">
                 <span className="text-9xl mb-10">🏥</span>
                 <p className="text-2xl font-black text-gray-400 uppercase tracking-tighter italic">{t.select}</p>
              </div>
           )}
        </div>
      </div>
    </div>
  )
}
