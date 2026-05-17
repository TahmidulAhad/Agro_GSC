import { useState, useEffect } from 'react'
import { detectAPI, cropAPI } from '../services/api'
import useStore from '../store/useStore'
import { useNavigate } from 'react-router-dom'

export default function DiseaseDetect() {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [crops, setCrops] = useState([])
  const [selectedCrop, setSelectedCrop] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const { lang } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    cropAPI.getAll().then(res => {
      setCrops(res.data.crops)
      if (res.data.crops.length > 0) setSelectedCrop(res.data.crops[0].ID)
    })
  }, [])

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (f) {
      setFile(f)
      setPreview(URL.createObjectURL(f))
      setResult(null)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !selectedCrop) return
    
    setLoading(true)
    const formData = new FormData()
    formData.append('image', file)
    formData.append('crop_id', selectedCrop)

    try {
      const { data } = await detectAPI.detect(formData)
      setResult(data)
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.error || "Analysis failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const t = {
    en: {
      title: "AI Disease Detection",
      subtitle: "Upload a photo to get 90%+ accurate diagnosis",
      labelCrop: "Select Crop",
      labelFile: "Upload Crop Photo",
      analyze: "Analyze Now",
      analyzing: "Analyzing Image...",
      result: "AI Analysis Result",
      treatment: "Recommendation",
      severity: "Severity",
      confidence: "AI Confidence"
    },
    bn: {
      title: "এআই রোগ শনাক্তকরণ",
      subtitle: "৯০%+ নির্ভুল রোগ নির্ণয়ের জন্য একটি ছবি আপলোড করুন",
      labelCrop: "ফসল নির্বাচন করুন",
      labelFile: "ফসলের ছবি আপলোড করুন",
      analyze: "শনাক্ত করুন",
      analyzing: "বিশ্লেষণ করা হচ্ছে...",
      result: "এআই বিশ্লেষণ ফলাফল",
      treatment: "পরামর্শ",
      severity: "তীব্রতা",
      confidence: "এআই নির্ভুলতা"
    }
  }[lang]

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-black text-gray-900 mb-2">{t.title}</h1>
        <p className="text-primary-600 font-bold uppercase tracking-widest text-[10px]">{t.subtitle}</p>
        <div className="w-16 h-1.5 bg-primary-600 mx-auto mt-4 rounded-full"></div>
      </div>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Upload Side */}
        <div className="card !p-8">
           <form onSubmit={handleUpload} className="space-y-6">
              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t.labelCrop}</label>
                 <select 
                   className="input cursor-pointer"
                   value={selectedCrop}
                   onChange={(e) => setSelectedCrop(e.target.value)}
                 >
                   {crops.map(c => <option key={c.ID} value={c.ID}>{c.name}</option>)}
                 </select>
              </div>

              <div className="space-y-2">
                 <label className="text-xs font-bold text-gray-400 uppercase tracking-widest ml-1">{t.labelFile}</label>
                 <div 
                   onClick={() => document.getElementById('cropFile').click()}
                   className={`border-4 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${preview ? 'border-primary-600 bg-primary-50' : 'border-gray-100 hover:border-primary-300 bg-gray-50'}`}
                 >
                    {preview ? (
                      <img src={preview} alt="preview" className="max-h-48 rounded-2xl shadow-md mb-4" />
                    ) : (
                      <div className="text-center space-y-2">
                        <span className="text-5xl block mb-2">📸</span>
                        <p className="text-xs font-black text-gray-400 uppercase tracking-widest">{lang === 'en' ? 'Click or Drag Item' : 'এখানে ক্লিক করুন'}</p>
                      </div>
                    )}
                    <input id="cropFile" type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                 </div>
              </div>

              <button 
                type="submit" 
                disabled={!file || loading}
                className="w-full btn-primary !py-5 text-lg font-black tracking-widest uppercase disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
              >
                 {loading ? (
                    <div className="flex items-center justify-center gap-3">
                       <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                       <span>{t.analyzing}</span>
                    </div>
                 ) : t.analyze}
              </button>
           </form>
        </div>

        {/* Result Side */}
        <div className="relative">
           {!result && !loading && (
             <div className="h-full border-4 border-dashed border-gray-100 rounded-3xl flex flex-col items-center justify-center p-12 text-center opacity-40 grayscale">
                <span className="text-8xl mb-6">🏜️</span>
                <p className="text-lg font-black text-gray-400 leading-tight uppercase tracking-tighter italic">Results will appear here after analysis</p>
             </div>
           )}

           {loading && (
              <div className="h-full bg-white rounded-3xl p-10 flex flex-col items-center justify-center text-center space-y-8 shadow-lift border border-primary-100">
                 <div className="relative">
                    <div className="w-24 h-24 rounded-full border-8 border-primary-50 border-t-primary-600 animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-3xl">🤖</div>
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-primary-900 mb-2">{lang === 'en' ? 'Scanning Pathology...' : 'প্যাথলজি স্ক্যান করা হচ্ছে...'}</h3>
                    <p className="text-xs font-bold text-primary-600 uppercase tracking-widest animate-pulse">Running CNN Model Inference</p>
                 </div>
              </div>
           )}

           {result && (
              <div className="card !p-0 shadow-lift overflow-hidden animate-slide">
                 <div className="bg-primary-900 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 font-black opacity-10 text-6xl">PATHOLOGY</div>
                    <h3 className="text-xs font-black text-primary-300 uppercase tracking-widest mb-2">{t.result}</h3>
                    <h2 className="text-3xl font-black">{lang === 'en' ? result.disease.name : result.disease.bangla_name}</h2>
                 </div>
                 
                 <div className="p-8 space-y-8">
                    <div className="space-y-2">
                       <div className="flex justify-between items-end mb-1">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{t.confidence}</p>
                          <p className="text-sm font-black text-primary-700">{result.confidence}%</p>
                       </div>
                       <div className="confidence-bar">
                          <div 
                            className={`confidence-fill ${result.confidence > 80 ? 'bg-green-500' : 'bg-amber-500'}`} 
                            style={{width: `${result.confidence}%`}}
                          ></div>
                       </div>
                       {result.status === 'expert_needed' && (
                         <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 mt-2">
                            <p className="text-[10px] font-bold text-amber-800 leading-tight">
                               {lang === 'en' ? '⚠️ Low confidence. Our AI has auto-forwarded this to a specialist for review.' : '⚠️ কম নির্ভুলতা। আমাদের এআই এটি পর্যালোচনার জন্য একজন বিশেষজ্ঞের কাছে পাঠিয়েছে।'}
                            </p>
                         </div>
                       )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.severity}</p>
                          <p className={`text-sm font-black uppercase ${result.disease.severity === 'high' ? 'text-red-600' : 'text-primary-700'}`}>{result.disease.severity}</p>
                       </div>
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">CROP TYPE</p>
                          <p className="text-sm font-black text-gray-800 uppercase">{result.request.crop?.name?.split(' (')[0]}</p>
                       </div>
                    </div>

                    <div className="space-y-2">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.treatment}</p>
                       <div className="p-5 bg-primary-50 rounded-2xl border border-primary-100 text-sm text-gray-800 leading-relaxed italic">
                          "{result.disease.treatment}"
                       </div>
                    </div>

                    <div className="flex gap-4 pt-4">
                       <button onClick={() => setResult(null)} className="flex-1 btn-secondary text-xs">{lang === 'en' ? 'Scan New' : 'নতুন স্ক্যান'}</button>
                       <button onClick={() => navigate('/history')} className="flex-1 btn-primary text-xs">{lang === 'en' ? 'View History' : 'ইতিহাস দেখুন'}</button>
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
    </div>
  )
}
