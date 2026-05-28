import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { detectAPI, marketAPI } from '../services/api'
import useStore from '../store/useStore'

export default function FarmerDashboard() {
  const { user, lang } = useStore()
  const [history, setHistory] = useState([])
  const [prices, setPrices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hRes, pRes] = await Promise.all([
          detectAPI.history(),
          marketAPI.getPrices({ market: 'Dhaka' })
        ])
        setHistory(hRes.data.requests.slice(0, 5))
        setPrices(pRes.data.prices.slice(0, 4))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const t = {
    en: {
      welcome: `Welcome, ${user.name}`,
      quickActions: "Quick Actions",
      detect: "Detect Disease",
      prices: "Market Prices",
      history: "My History",
      recent: "Recent Detections",
      marketWatch: "Market Watch (Dhaka)",
      noHistory: "No detections yet. Upload a photo to start!"
    },
    bn: {
      welcome: `স্বাগতম, ${user.name}`,
      quickActions: "দ্রুত মেনু",
      detect: "রোগ শনাক্তকরণ",
      prices: "বাজার মূল্য",
      history: "আমার ইতিহাস",
      recent: "সাম্প্রতিক শনাক্তকরণ",
      marketWatch: "বাজার পর্যবেক্ষণ (ঢাকা)",
      noHistory: "এখনো কোনো শনাক্তকরণ নেই। শুরু করতে ছবি আপলোড করুন!"
    }
  }[lang]

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-fade">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-1">{t.welcome}</h1>
          <p className="text-primary-600 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse"></span>
            {lang === 'en' ? 'Farmer Account Active' : 'কৃষক অ্যাকাউন্ট সক্রিয়'}
          </p>
        </div>
        <div className="flex items-center gap-3">
           <div className="bg-white px-4 py-2 rounded-xl border border-gray-100 shadow-sm">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mb-1">Location</p>
              <p className="text-sm font-bold text-gray-800 leading-none">{user.location || 'Bangladesh'}</p>
           </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 ml-2">{t.quickActions}</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <Link to="/detect" className="card group hover:bg-primary-700 hover:text-white transition-all cursor-pointer">
                <span className="text-3xl block mb-4 group-hover:scale-110 transition">🔍</span>
                <p className="font-black leading-tight">{t.detect}</p>
              </Link>
              <Link to="/market" className="card group hover:bg-primary-700 hover:text-white transition-all cursor-pointer">
                <span className="text-3xl block mb-4 group-hover:scale-110 transition">📈</span>
                <p className="font-black leading-tight">{t.prices}</p>
              </Link>
              <Link to="/history" className="card group hover:bg-primary-700 hover:text-white transition-all cursor-pointer">
                <span className="text-3xl block mb-4 group-hover:scale-110 transition">📜</span>
                <p className="font-black leading-tight">{t.history}</p>
              </Link>
            </div>
          </section>

          {/* Recent History */}
          <section>
            <div className="flex justify-between items-center mb-4 px-2">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.recent}</h2>
              <Link to="/history" className="text-xs font-bold text-primary-700 hover:underline">{lang === 'en' ? 'View All' : 'সবগুলো দেখুন'}</Link>
            </div>
            <div className="space-y-3">
              {loading ? [1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 animate-pulse rounded-2xl"></div>) : 
                history.length > 0 ? history.map((req) => (
                  <div key={req.ID} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-primary-200 transition">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center text-xl overflow-hidden border border-primary-100">
                        {req.image_url ? <img src={req.image_url} alt="crop" className="w-full h-full object-cover" /> : <span>🌾</span>}
                      </div>
                      <div>
                        <p className="font-black text-gray-800 leading-none mb-1.5">{lang === 'en' ? req.predicted_disease : req.bangla_disease}</p>
                        <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">{req.crop?.name} • {new Date(req.CreatedAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {req.status === 'detected' && <span className="badge-detected">Detected</span>}
                      {req.status === 'expert_needed' && <span className="badge-expert">Pending Expert</span>}
                      {req.status === 'expert_accepted' && <span className="badge-expert !bg-primary-100 !text-primary-800 border !border-primary-300">Expert Assigned</span>}
                      {req.status === 'resolved' && <span className="badge-resolved">Resolved</span>}
                    </div>
                  </div>
                )) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400 text-sm font-medium italic">
                    {t.noHistory}
                  </div>
                )}
            </div>
          </section>
        </div>

        {/* Market Sidebar */}
        <div className="space-y-8">
          <section>
             <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4 ml-2">{t.marketWatch}</h2>
             <div className="card space-y-4">
                {loading ? [1,2,3,4].map(i => <div key={i} className="h-12 bg-gray-50 animate-pulse rounded-xl"></div>) : 
                  prices.map((p, i) => (
                    <div key={i} className="flex justify-between items-center pb-3 border-b border-gray-50 last:border-0 last:pb-0">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{p.crop?.emoji || '🌾'}</span>
                        <p className="text-sm font-bold text-gray-800">{lang === 'en' ? p.crop?.name?.split(' (')[0] : p.crop?.name?.split('(')[1].replace(')', '')}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-primary-800">৳ {p.wholesale}</p>
                        <p className={`text-[10px] font-bold flex items-center justify-end ${p.trend === 'up' ? 'text-red-500' : 'text-green-600'}`}>
                          {p.trend === 'up' ? '↑' : '↓'} {Math.abs(p.change_amt)}%
                        </p>
                      </div>
                    </div>
                  ))
                }
                <Link to="/market" className="block text-center pt-2 text-xs font-black text-primary-700 hover:text-primary-800 uppercase tracking-widest">{lang === 'en' ? 'More Market Data' : 'আরও তথ্য দেখুন'}</Link>
             </div>
          </section>

          {/* Tips Card */}
          <div className="bg-primary-900 rounded-3xl p-6 text-white shadow-lift relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full"></div>
             <h3 className="text-lg font-black mb-2 relative z-10">{lang === 'en' ? 'Agro Tips' : 'কৃষি টিপস'}</h3>
             <p className="text-xs text-primary-200 leading-relaxed mb-4 relative z-10">
                {lang === 'en' 
                  ? "Early detection of Potato Late Blight can save up to 70% yield. Check your crops daily!"
                  : "আলুর নাবি ধ্বসা রোগ দ্রুত শনাক্ত করলে ৭০% পর্যন্ত ফলন বাঁচানো সম্ভব। প্রতিদিন আপনার ফসল পরীক্ষা করুন!"}
             </p>
             <Link to="/detect" className="inline-block bg-amber-400 text-primary-950 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-lg hover:bg-amber-300 transition relative z-10">
                {lang === 'en' ? 'Scan Now' : 'এখনই পরীক্ষা করুন'}
             </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
