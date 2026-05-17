import { useState, useEffect, useRef } from 'react'
import { detectAPI, getWsUrl } from '../services/api'
import useStore from '../store/useStore'
import { Link } from 'react-router-dom'

export default function History() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const { lang, user } = useStore()

  // Chat states
  const [selectedChatReq, setSelectedChatReq] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [chatInput, setChatInput] = useState('')
  const ws = useRef(null)
  const chatEndRef = useRef(null)

  useEffect(() => {
    detectAPI.history().then(res => {
      setRequests(res.data.requests)
      setLoading(false)
    }).catch(err => {
      console.error(err)
      setLoading(false)
    })
  }, [])

  useEffect(() => {
    if (selectedChatReq) {
      setChatMessages([])
      ws.current = new WebSocket(getWsUrl(selectedChatReq.ID))
      ws.current.onmessage = (e) => {
        const data = JSON.parse(e.data)
        if (data.type === 'message' || data.type === 'history') {
          setChatMessages(prev => [...prev, data])
        }
      }
      return () => ws.current?.close()
    }
  }, [selectedChatReq])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  const sendChatMessage = (e) => {
    e.preventDefault()
    if (!chatInput || !ws.current) return
    ws.current.send(JSON.stringify({ message: chatInput }))
    setChatInput('')
  }

  const handleEscalate = async (id) => {
    if (!confirm(lang === 'en' ? 'Are you sure you want to consult an expert for this scan?' : 'আপনি কি নিশ্চিত যে আপনি এই স্ক্যানটির জন্য একজন বিশেষজ্ঞের পরামর্শ চান?')) return
    try {
      const res = await detectAPI.escalate(id)
      setRequests(prev => prev.map(r => r.ID === id ? { ...r, status: 'expert_needed' } : r))
      setSelectedChatReq(res.data.request)
    } catch (err) {
      console.error(err)
      alert(lang === 'en' ? 'Failed to escalate request.' : 'অনুরোধ বিশেষজ্ঞের কাছে পাঠাতে ব্যর্থ হয়েছে।')
    }
  }

  const t = {
    en: {
      title: "My Diagnosis History",
      subtitle: "Track your crop health records and expert resolutions",
      noData: "No history found. Start your first scan today!",
      newScan: "New Scan",
      tableDate: "Date",
      tableCrop: "Crop",
      tableDisease: "Detected Disease",
      tableConfidence: "AI Confidence",
      tableStatus: "Status",
      viewChat: "Expert Chat"
    },
    bn: {
      title: "আমার শনাক্তকরণ ইতিহাস",
      subtitle: "আপনার ফসলের স্বাস্থ্যের রেকর্ড এবং বিশেষজ্ঞদের সমাধান ট্র্যাক করুন",
      noData: "কোনো ইতিহাস পাওয়া যায়নি। আজই আপনার প্রথম স্ক্যান শুরু করুন!",
      newScan: "নতুন স্ক্যান",
      tableDate: "তারিখ",
      tableCrop: "ফসল",
      tableDisease: "শনাক্ত করা রোগ",
      tableConfidence: "এআই নির্ভুলতা",
      tableStatus: "অবস্থা",
      viewChat: "বিশেষজ্ঞ চ্যাট"
    }
  }[lang]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-fade">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-primary-600 font-bold uppercase tracking-widest text-[10px] md:text-xs">{t.subtitle}</p>
          <div className="w-24 h-2 bg-amber-400 mt-6 rounded-full"></div>
        </div>
        <Link to="/detect" className="btn-primary !px-8 !py-4 text-xs font-black uppercase tracking-widest pulse-green">
           {t.newScan}
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-6">
          {[1,2,3,4].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse shadow-sm"></div>)}
        </div>
      ) : requests.length > 0 ? (
        <div className="grid gap-6">
          {requests.map((req) => (
            <div key={req.ID} className="bg-white rounded-3xl p-6 shadow-card border border-gray-100 flex flex-col md:flex-row items-center gap-8 hover:border-primary-300 transition-all group">
               <div className="w-full md:w-32 h-32 rounded-2xl bg-gray-50 overflow-hidden border border-gray-100 flex-shrink-0">
                  {req.image_url ? (
                    <img src={req.image_url} alt="scan" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🌾</div>
                  )}
               </div>
               
               <div className="flex-1 grid md:grid-cols-4 gap-6 w-full">
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.tableDate}</p>
                     <p className="text-sm font-bold text-gray-800">{new Date(req.CreatedAt).toLocaleDateString()}</p>
                     <p className="text-[10px] text-primary-600 font-bold uppercase">{new Date(req.CreatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.tableCrop}</p>
                     <div className="flex items-center gap-2">
                        <span className="text-xl">{req.Crop?.emoji || '🌾'}</span>
                        <p className="text-sm font-black text-gray-900">{req.Crop?.name}</p>
                     </div>
                  </div>

                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.tableDisease}</p>
                     <p className="text-sm font-black text-gray-900">{lang === 'en' ? req.predicted_disease : req.bangla_disease}</p>
                     <div className="flex items-center gap-2 mt-1">
                        <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
                           <div className="h-full bg-primary-500" style={{width: `${req.confidence}%`}}></div>
                        </div>
                        <span className="text-[10px] font-black text-primary-700">{req.confidence}%</span>
                     </div>
                  </div>

                  <div className="flex flex-col justify-center items-end gap-3">
                     <div className="text-right">
                        {req.status === 'detected' && <span className="badge-detected text-[10px] !px-4 !py-1.5 uppercase tracking-widest">Auto Detected</span>}
                        {req.status === 'expert_needed' && <span className="badge-expert text-[10px] !px-4 !py-1.5 uppercase tracking-widest">In Consultation</span>}
                        {req.status === 'resolved' && <span className="badge-resolved text-[10px] !px-4 !py-1.5 uppercase tracking-widest">Expert Resolved</span>}
                     </div>
                     {req.status === 'detected' && (
                        <button 
                           onClick={() => handleEscalate(req.ID)}
                           className="text-[9px] bg-amber-500 hover:bg-amber-600 text-white font-black px-3 py-1.5 rounded-lg uppercase tracking-wider transition active:scale-95 animate-fade"
                        >
                           {lang === 'en' ? 'Consult Expert' : 'বিশেষজ্ঞ পরামর্শ'}
                        </button>
                     )}
                     {req.status !== 'detected' && (
                        <p 
                           onClick={() => setSelectedChatReq(req)}
                           className="text-[10px] text-primary-700 font-black hover:underline cursor-pointer uppercase tracking-tighter"
                        >
                           {t.viewChat} →
                        </p>
                     )}
                  </div>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-20 card bg-primary-50 text-center border-dashed border-primary-200">
           <span className="text-8xl block mb-6 grayscale opacity-20">🕳️</span>
           <p className="text-gray-400 font-black uppercase text-2xl italic tracking-tighter leading-none">{t.noData}</p>
           <div className="mt-8">
              <Link to="/detect" className="btn-amber px-10 py-4 text-xs tracking-widest uppercase">{t.newScan} NOW</Link>
           </div>
        </div>
      )}

      {/* Dynamic Chat Modal Overlay */}
      {selectedChatReq && (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade">
            <div className="bg-white rounded-3xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden shadow-lift border border-gray-100 animate-slide">
               {/* Modal Header */}
               <div className="bg-primary-950 text-white p-5 flex items-center justify-between relative overflow-hidden">
                  <div className="absolute -top-10 -left-10 w-24 h-24 bg-white/5 rounded-full"></div>
                  <div className="flex items-center gap-4 relative z-10">
                     <div className="w-12 h-12 rounded-xl bg-white/10 overflow-hidden border border-white/20 flex-shrink-0">
                        {selectedChatReq.image_url ? (
                           <img src={selectedChatReq.image_url} alt="crop" className="w-full h-full object-cover" />
                        ) : (
                           <div className="w-full h-full flex items-center justify-center text-xl">🌾</div>
                        )}
                     </div>
                     <div>
                        <h3 className="font-black text-sm leading-tight">
                           {lang === 'en' ? selectedChatReq.predicted_disease : selectedChatReq.bangla_disease}
                        </h3>
                        <p className="text-[10px] text-primary-200 font-bold uppercase tracking-wider">
                           {selectedChatReq.Crop?.name} • {lang === 'en' ? 'AI confidence' : 'এআই নিশ্চিততা'}: {selectedChatReq.confidence}%
                        </p>
                     </div>
                  </div>
                  <button 
                     onClick={() => setSelectedChatReq(null)}
                     className="bg-white/10 hover:bg-white/25 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-black transition relative z-10 active:scale-90"
                  >
                     ✕
                  </button>
               </div>

               {/* Expert Resolution Header if Resolved */}
               {selectedChatReq.status === 'resolved' && (
                  <div className="bg-amber-50 border-b border-amber-200 p-5 space-y-2 animate-fade">
                     <p className="text-[10px] font-black text-amber-800 uppercase tracking-widest flex items-center gap-1.5">
                        🩺 {lang === 'en' ? "Expert Diagnosis & Treatment" : "বিশেষজ্ঞ প্রেসক্রিপশন ও পরামর্শ"}
                     </p>
                     <p className="text-xs text-gray-700 leading-relaxed">
                        <strong>{lang === 'en' ? 'Expert Notes' : 'বিশেষজ্ঞের মন্তব্য'}:</strong> {selectedChatReq.expert_notes}
                     </p>
                     <div className="bg-white p-3 rounded-xl border border-amber-100 text-xs text-primary-950 font-medium">
                        <strong>{lang === 'en' ? 'Recommended Treatment' : 'প্রস্তাবিত চিকিৎসা পদক্ষেপ'}:</strong> {selectedChatReq.treatment}
                     </div>
                  </div>
               )}

               {/* Chat Body */}
               <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50 custom-scrollbar">
                  {chatMessages.length === 0 ? (
                     <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                        <span className="text-4xl mb-2">💬</span>
                        <p className="text-xs font-black uppercase tracking-widest text-gray-400">
                           {lang === 'en' ? 'Connecting to Consultation Room...' : 'বিশেষজ্ঞ পরামর্শ কক্ষের সাথে সংযুক্ত হচ্ছে...'}
                        </p>
                     </div>
                  ) : (
                     chatMessages.map((m, i) => {
                        if (m.type === 'system') {
                           return (
                              <div key={i} className="text-center">
                                 <span className="inline-block bg-primary-100/50 border border-primary-100 text-primary-800 text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                                    {m.message}
                                 </span>
                              </div>
                           )
                        }
                        const isSelf = m.sender_name === user.name
                        return (
                           <div key={i} className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}>
                              <div className={`max-w-[80%] p-4 rounded-2xl text-xs shadow-sm ${isSelf ? 'bg-primary-700 text-white rounded-tr-none' : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'}`}>
                                 <p className="text-[7px] font-black opacity-60 uppercase mb-1">{m.sender_name}</p>
                                 <p className="font-semibold leading-relaxed">{m.message}</p>
                              </div>
                              <span className="text-[7px] font-bold text-gray-300 uppercase mt-1 px-1">
                                 {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                           </div>
                        )
                     })
                  )}
                  <div ref={chatEndRef} />
               </div>

               {/* Chat Input Form */}
               <form onSubmit={sendChatMessage} className="p-4 bg-white border-t border-gray-100 flex gap-3">
                  <input 
                     type="text" 
                     className="input bg-gray-50 !py-3.5" 
                     placeholder={lang === 'en' ? 'Type message for the expert...' : 'বিশেষজ্ঞের জন্য বার্তা লিখুন...'} 
                     value={chatInput}
                     onChange={(e) => setChatInput(e.target.value)}
                  />
                  <button 
                     type="submit" 
                     className="btn-primary !px-6 !py-3.5 font-black tracking-widest uppercase text-xs flex-shrink-0"
                  >
                     {lang === 'en' ? 'Send' : 'পাঠান'}
                  </button>
               </form>
            </div>
         </div>
      )}
    </div>
  )
}
