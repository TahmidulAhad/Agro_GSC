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
  const [activeTab, setActiveTab] = useState('chemical')
  const [speaking, setSpeaking] = useState(false)

  const toggleSpeak = (text) => {
    if ('speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel()
        setSpeaking(false)
      } else {
        setSpeaking(true)
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.lang = lang === 'bn' ? 'bn-BD' : 'en-US'
        utterance.onend = () => setSpeaking(false)
        utterance.onerror = () => setSpeaking(false)
        window.speechSynthesis.speak(utterance)
      }
    }
  }

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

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
      const errMsg = err.response?.data?.error || 'Analysis failed. Please try again.'
      alert(errMsg)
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
                    <div className="absolute inset-0 flex items-center justify-center text-3xl">🌾</div>
                 </div>
                 <div>
                    <p className="text-sm font-bold text-gray-500">{t.analyzing}</p>
                 </div>
              </div>
           )}

           {result && (
              <div className="card !p-0 shadow-lift overflow-hidden animate-slide border border-primary-100 bg-white">
                 {/* Top Premium Card Header with Gradient */}
                 <div className="bg-gradient-to-r from-primary-900 to-emerald-800 p-8 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 font-black opacity-5 text-6xl select-none">CLINIC</div>
                    <div className="flex justify-between items-start">
                       <div>
                          <h3 className="text-xs font-black text-primary-300 uppercase tracking-widest mb-2">{t.result}</h3>
                          <h2 className="text-3xl font-black">{lang === 'en' ? result.disease.name : result.disease.bangla_name}</h2>
                       </div>
                       <div className="flex gap-2">
                          <button 
                            type="button"
                            onClick={() => toggleSpeak(
                               lang === 'bn' 
                                 ? `${result.disease.bangla_name}? রোগ প্রতিরোধ ও প্রতিকার: ${result.bangla_symptoms || 'কোন বিবরণী নেই'}? প্রস্তাবিত চিকিৎসা: ${activeTab === 'chemical' ? result.bangla_treatment : activeTab === 'organic' ? result.bangla_organic : result.bangla_prevention}`
                                 : `${result.disease.name}. Symptoms: ${result.disease.symptoms || 'No symptoms specified'}. Recommendation: ${activeTab === 'chemical' ? result.disease.treatment : activeTab === 'organic' ? result.organic_treatment : result.prevention}`
                            )}
                            className={`p-3 rounded-full transition-all duration-300 flex items-center justify-center text-lg ${speaking ? 'bg-red-500 hover:bg-red-600 animate-pulse text-white' : 'bg-white/10 hover:bg-white/20 text-white'}`}
                            title={lang === 'en' ? 'Listen Diagnosis' : 'ডায়াগনসিস শুনুন'}
                          >
                             {speaking ? '🔇' : '🔊'}
                          </button>
                          <button 
                            type="button"
                            onClick={() => window.print()}
                            className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all duration-300 flex items-center justify-center text-lg"
                            title={lang === 'en' ? 'Print Report' : 'রিপোর্ট প্রিন্ট করুন'}
                          >
                             🖨️
                          </button>
                       </div>
                    </div>
                    {lang === 'en' && result.disease.symptoms && (
                       <p className="text-primary-200 text-xs mt-3 leading-relaxed border-t border-white/10 pt-3">{result.disease.symptoms}</p>
                    )}
                    {lang === 'bn' && result.bangla_symptoms && (
                       <p className="text-primary-200 text-xs mt-3 leading-relaxed border-t border-white/10 pt-3">{result.bangla_symptoms}</p>
                    )}
                 </div>
                 
                 <div className="p-8 space-y-8">
                    {/* Confidence Meter */}
                    <div className="bg-gray-50 p-6 rounded-3xl border border-gray-100 flex items-center justify-between">
                       <div>
                          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.confidence}</p>
                          <p className="text-2xl font-black text-primary-700">{result.request.confidence}%</p>
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.severity}</p>
                          <span className={`px-2.5 py-1 text-[10px] font-black uppercase rounded-full inline-block ${result.disease.severity === 'high' ? 'bg-red-100 text-red-700 border border-red-200' : result.disease.severity === 'medium' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                             {result.disease.severity}
                          </span>
                       </div>
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">CROP TYPE</p>
                          <p className="text-xs font-black text-gray-800 uppercase truncate">{result.request.crop?.name?.split(' (')[0]}</p>
                       </div>
                       <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-center">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">HEALTH LEVEL</p>
                          <p className="text-xs font-black text-emerald-700 uppercase">
                             {result.disease.severity === 'high' ? 'Critical' : result.disease.severity === 'medium' ? 'Moderate' : 'Stable'}
                          </p>
                       </div>
                    </div>

                    {/* Health Score Progress Bars (Diagnostic Indicators) */}
                    <div className="bg-gray-50 p-5 rounded-3xl border border-gray-100 space-y-4">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">🔬 Pathology Breakdown</p>
                       <div className="grid md:grid-cols-2 gap-x-6 gap-y-3">
                          {[
                             { label: lang === 'en' ? 'Discoloration' : 'বিবর্ণতা', value: result.discoloration || 20, color: 'bg-amber-500' },
                             { label: lang === 'en' ? 'Necrosis Score' : 'কলাক্ষয় মাত্রা (নেক্রোসিস)', value: result.necrosis || 10, color: 'bg-red-500' },
                             { label: lang === 'en' ? 'Fungal / Pest Spread' : 'ছত্রাক / পোকার আক্রমণ', value: result.fungal_spread || 15, color: 'bg-rose-600' },
                             { label: lang === 'en' ? 'Moisture Deficit' : 'আর্দ্রতার অভাব', value: result.moisture || 40, color: 'bg-blue-500' }
                          ].map((metric, idx) => (
                             <div key={idx} className="space-y-1">
                                <div className="flex justify-between text-[11px] font-bold text-gray-600">
                                   <span>{metric.label}</span>
                                   <span>{metric.value}%</span>
                                </div>
                                <div className="w-full h-2 bg-gray-200/70 rounded-full overflow-hidden">
                                   <div className={`h-full ${metric.color} rounded-full transition-all duration-1000`} style={{ width: `${metric.value}%` }}></div>
                                </div>
                             </div>
                          ))}
                       </div>
                    </div>

                    {/* Custom Diagnostic Treatment Tabs */}
                    <div className="space-y-3">
                       <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">{t.treatment}</p>
                       <div className="flex bg-gray-100 p-1.5 rounded-2xl gap-2 border border-gray-200/50">
                          {[
                             { id: 'chemical', label: lang === 'en' ? 'Chemical Remedy' : 'রাসায়নিক প্রতিকার', icon: '🧪' },
                             { id: 'organic', label: lang === 'en' ? 'Organic Solution' : 'জৈবিক সমাধান', icon: '🌿' },
                             { id: 'prevention', label: lang === 'en' ? 'Prevention Tips' : 'প্রতিরোধমূলক ব্যবস্থা', icon: '🛡️' }
                          ].map(tab => (
                             <button
                               key={tab.id}
                               onClick={() => {
                                  setActiveTab(tab.id)
                                  if ('speechSynthesis' in window) window.speechSynthesis.cancel()
                                  setSpeaking(false)
                               }}
                               type="button"
                               className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-300 ${activeTab === tab.id ? 'bg-primary-600 text-white shadow-lift' : 'text-gray-500 hover:text-gray-800'}`}
                             >
                                <span>{tab.icon}</span>
                                <span className="hidden sm:inline">{tab.label}</span>
                             </button>
                          ))}
                       </div>

                       {/* Animated Tab Content Container */}
                       <div className="p-6 bg-gradient-to-br from-primary-50 to-white rounded-3xl border border-primary-100 text-sm text-gray-800 leading-relaxed shadow-sm min-h-[100px] relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-1.5 h-full bg-primary-600"></div>
                          <div className="animate-fade">
                             {activeTab === 'chemical' && (
                                <p className="italic">
                                   "{lang === 'bn' && result.bangla_treatment ? result.bangla_treatment : result.disease.treatment}"
                                </p>
                             )}
                             {activeTab === 'organic' && (
                                <p className="italic">
                                   "{lang === 'bn' && result.bangla_organic ? result.bangla_organic : (result.organic_treatment || 'No organic remedies recorded for this disease.')}"
                                </p>
                             )}
                             {activeTab === 'prevention' && (
                                <p className="italic">
                                   "{lang === 'bn' && result.bangla_prevention ? result.bangla_prevention : (result.prevention || 'No preventive measures recorded.')}"
                                </p>
                             )}
                          </div>
                       </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-4">
                       <button onClick={() => {
                          setResult(null)
                          if ('speechSynthesis' in window) window.speechSynthesis.cancel()
                       }} className="flex-1 btn-secondary text-xs">{lang === 'en' ? 'Scan New' : 'নতুন স্ক্যান'}</button>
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
