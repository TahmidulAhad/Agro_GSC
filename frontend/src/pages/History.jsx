import { useState, useEffect } from 'react'
import { detectAPI } from '../services/api'
import useStore from '../store/useStore'
import { Link, useNavigate } from 'react-router-dom'

export default function History() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const { lang } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    detectAPI.history().then(res => {
      setRequests(res.data.requests)
      setLoading(false)
    }).catch(err => {
      console.error(err)
      setLoading(false)
    })
  }, [])

  const handleEscalate = async (id) => {
    if (!confirm(lang === 'en' ? 'Are you sure you want to consult an expert for this scan?' : 'আপনি কি নিশ্চিত যে আপনি এই স্ক্যানটির জন্য একজন বিশেষজ্ঞের পরামর্শ চান?')) return
    try {
      const res = await detectAPI.escalate(id)
      setRequests(prev => prev.map(r => r.ID === id ? { ...r, status: 'expert_needed' } : r))
      // Navigate to chat page after escalation
      navigate(`/chat/${id}`)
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
                        {req.status === 'expert_needed' && <span className="badge-expert text-[10px] !px-4 !py-1.5 uppercase tracking-widest">Pending Expert</span>}
                        {req.status === 'expert_accepted' && <span className="badge-expert !bg-primary-100 !text-primary-800 border !border-primary-300 text-[10px] !px-4 !py-1.5 uppercase tracking-widest">In Consultation</span>}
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
                        <button 
                           onClick={() => navigate(`/chat/${req.ID}`)}
                           className="text-[9px] bg-primary-600 hover:bg-primary-700 text-white font-black px-3 py-1.5 rounded-lg uppercase tracking-wider transition active:scale-95 animate-fade"
                        >
                           {lang === 'en' ? '💬 Chat' : '💬 চ্যাট'}
                        </button>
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
    </div>
  )
}
