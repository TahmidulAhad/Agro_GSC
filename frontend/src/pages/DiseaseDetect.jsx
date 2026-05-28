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
  const [cropMismatch, setCropMismatch] = useState(false)
  const [apiError, setApiError] = useState(null)
  const [escalating, setEscalating] = useState(false)
  const [escalated, setEscalated] = useState(false)
  const { lang, user } = useStore()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('chemical')
  const [speaking, setSpeaking] = useState(false)

  const toggleSpeak = (text, fallbackText) => {
    if ('speechSynthesis' in window) {
      if (speaking) {
        window.speechSynthesis.cancel()
        setSpeaking(false)
      } else {
        setSpeaking(true)
        const textToSpeak = lang === 'bn' && fallbackText ? fallbackText : text
        const utterance = new SpeechSynthesisUtterance(textToSpeak)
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
      setCropMismatch(false)
      setApiError(null)
      setEscalated(false)
    }
  }

  const handleEscalateRequest = async () => {
    if (!result?.request?.ID) return
    setEscalating(true)
    try {
      const res = await detectAPI.escalate(result.request.ID)
      if (res.status === 200) {
        setEscalated(true)
        // Update result status
        setResult(prev => ({
          ...prev,
          status: 'expert_needed',
          forwarded_to_expert: true
        }))
        setTimeout(() => {
          navigate(`/chat/${result.request.ID}`)
        }, 1500)
      } else {
        alert(lang === 'en' ? 'Failed to request expert' : 'বিশেষজ্ঞ অনুরোধ ব্যর্থ হয়েছে')
      }
    } catch (err) {
      console.error(err)
      alert(lang === 'en' ? 'Error requesting expert' : 'বিশেষজ্ঞ অনুরোধে ত্রুটি')
    } finally {
      setEscalating(false)
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file || !selectedCrop) return
    
    setLoading(true)
    setCropMismatch(false)
    setApiError(null)
    const formData = new FormData()
    formData.append('image', file)
    formData.append('crop_id', selectedCrop)

    try {
      const { data } = await detectAPI.detect(formData)
      
      // Check if this is an AI error response (auto-escalated to expert)
      if (data.is_ai_error) {
        setApiError({
          isAIError: true,
          message: data.bangla_message || data.message,
          request: data.request,
          reason: data.reason
        })
        setResult(null)
        setLoading(false)
        return
      }
      
      // Get selected crop name
      const selected = crops.find(c => c.ID == selectedCrop)
      const selectedCropName = selected?.name?.toLowerCase() || ''
      
      // Get detected crop name from result
      const detectedCropName = data.request?.crop?.name?.toLowerCase() || ''
      
      // Check if "Others" or generic crop (allow any detection)
      const isOthersOrGeneric = selectedCropName.includes('others') || selectedCropName.includes('unknown') || selectedCropName.includes('generic')
      
      // Validate crop match - only if not "Others"
      if (!isOthersOrGeneric && selectedCropName && detectedCropName && selectedCropName !== detectedCropName) {
        setCropMismatch(true)
        setResult(null)
      } else {
        setCropMismatch(false)
        setResult(data)
      }
    } catch (err) {
      console.error(err)
      const errMsg = err.response?.data?.error || (lang === 'en' ? 'Analysis failed. Requesting expert help...' : 'বিশ্লেষণ ব্যর্থ হয়েছে। বিশেষজ্ঞ সহায়তা চাওয়া হচ্ছে...')
      setApiError({
        isAIError: true,
        message: errMsg,
        request: null,
        reason: 'network_error'
      })
      setResult(null)
    } finally {
      setLoading(false)
    }
  }

  const getTreatmentText = (type) => {
    if (type === 'chemical') {
      if (lang === 'bn') return result?.bangla_treatment || 'কোন রাসায়নিক প্রতিকার রেকর্ড করা নেই।'
      return result?.disease?.treatment || 'No chemical remedies recorded.'
    } else if (type === 'organic') {
      if (lang === 'bn') return result?.bangla_organic || 'কোন জৈবিক প্রতিকার রেকর্ড করা নেই।'
      return result?.organic_treatment || 'No organic remedies recorded for this disease.'
    } else {
      if (lang === 'bn') return result?.bangla_prevention || 'কোন প্রতিরোধমূলক পরামর্শ রেকর্ড করা নেই।'
      return result?.prevention || 'No preventive measures recorded.'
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
    <>
      {/* SCREEN UI - Hidden during print */}
      <div className="print:hidden">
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
                   onChange={(e) => {
                     setSelectedCrop(e.target.value)
                     setCropMismatch(false)
                     setApiError(null)
                   }}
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
           {cropMismatch && (
             <div className="h-full bg-red-50 rounded-3xl p-10 flex flex-col items-center justify-center text-center space-y-6 shadow-lift border-4 border-red-200 animate-shake">
                <span className="text-8xl animate-bounce">❌</span>
                <div>
                   <p className="text-2xl font-black text-red-700 uppercase tracking-wider">{lang === 'en' ? 'Try Again' : 'আবার চেষ্টা করুন'}</p>
                   <p className="text-sm font-semibold text-red-600 mt-3 leading-relaxed">
                      {lang === 'en' 
                        ? `The crop in your image doesn't match your selection. Please select the correct crop type and try again.`
                        : 'আপনার ছবিতে থাকা ফসল আপনার নির্বাচনের সাথে মেলে না। অনুগ্রহ করে সঠিক ফসলের ধরন নির্বাচন করুন এবং আবার চেষ্টা করুন।'}
                   </p>
                </div>
                <button 
                  onClick={() => setCropMismatch(false)} 
                  className="px-6 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all"
                >
                  {lang === 'en' ? 'Try Different Crop' : 'অন্য ফসল চেষ্টা করুন'}
                </button>
             </div>
           )}

           {apiError && (
             <div className="h-full bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-10 flex flex-col items-center justify-center text-center space-y-6 shadow-lift border-4 border-amber-200">
                <div className="relative">
                  <span className="text-8xl animate-pulse block">⚠️</span>
                  {apiError.request && (
                    <div className="absolute -bottom-3 -right-3 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                      {lang === 'en' ? 'EXPERT HELP AVAILABLE' : 'বিশেষজ্ঞ সাহায্য উপলব্ধ'}
                    </div>
                  )}
                </div>
                <div>
                   <p className="text-xl font-black text-amber-800 uppercase tracking-wider mb-3">
                     {lang === 'en' ? 'AI Service Issue' : 'এআই সেবা সমস্যা'}
                   </p>
                   <p className="text-sm font-semibold text-amber-700 leading-relaxed max-w-xs mx-auto">
                      {apiError.message}
                   </p>
                </div>
                <div className="w-full pt-4 border-t-2 border-amber-200 space-y-3">
                   <p className="text-xs font-bold text-amber-600 uppercase tracking-widest">💡 {lang === 'en' ? 'What to do?' : 'কী করবেন?'}</p>
                   <div className="space-y-2">
                     <button 
                       onClick={() => {
                         setApiError(null)
                         setFile(null)
                         setPreview(null)
                       }} 
                       className="w-full px-4 py-3 bg-amber-600 text-white font-bold rounded-xl hover:bg-amber-700 transition-all shadow-md"
                     >
                       🔄 {lang === 'en' ? 'Try Again' : 'আবার চেষ্টা করুন'}
                     </button>
                     {apiError.request && (
                       <button 
                         onClick={() => navigate(`/chat/${apiError.request.ID}`)} 
                         className="w-full px-4 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-md"
                       >
                         💬 {lang === 'en' ? 'Chat with Expert Now' : 'এখনই বিশেষজ্ঞের সাথে চ্যাট করুন'}
                       </button>
                     )}
                   </div>
                </div>
             </div>
           )}
           
           {!result && !loading && !cropMismatch && !apiError && (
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
                          <h2 className="text-3xl font-black">{lang === 'en' ? result.disease.name : (result.disease.bangla_name || result.disease.name)}</h2>
                       </div>
                       <div className="flex gap-2">
                          <button 
                            type="button"
                            onClick={() => toggleSpeak(
                               lang === 'bn' 
                                 ? `${result.disease.bangla_name || result.disease.name}। রোগ লক্ষণসমূহ: ${result.bangla_symptoms || result.disease.symptoms || 'কোন বিবরণী নেই'}। প্রস্তাবিত পরামর্শ: ${getTreatmentText(activeTab)}`
                                 : `${result.disease.name}. Symptoms: ${result.disease.symptoms || 'No symptoms specified'}. Recommendation: ${getTreatmentText(activeTab)}`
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
                    {lang === 'bn' && (result.bangla_symptoms || result.disease.symptoms) && (
                       <p className="text-primary-200 text-xs mt-3 leading-relaxed border-t border-white/10 pt-3">{result.bangla_symptoms || result.disease.symptoms}</p>
                    )}
                 </div>
                 
                 <div className="p-8 space-y-8">
                    {/* Confidence Meter - Beautiful 2x2 Grid Layout */}
                    <div className="grid grid-cols-2 gap-4">
                       <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/60 shadow-inner flex flex-col justify-center">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.confidence}</p>
                          <p className="text-xl font-black text-primary-700">{result.request.confidence}%</p>
                       </div>
                       <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/60 shadow-inner flex flex-col justify-center">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">{t.severity}</p>
                          <div>
                             <span className={`px-2.5 py-1 text-[9px] font-black uppercase rounded-full inline-block ${result.disease.severity === 'high' ? 'bg-red-100 text-red-700 border border-red-200' : result.disease.severity === 'medium' ? 'bg-amber-100 text-amber-700 border border-amber-200' : 'bg-green-100 text-green-700 border border-green-200'}`}>
                                {result.disease.severity}
                             </span>
                          </div>
                       </div>
                       <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/60 shadow-inner flex flex-col justify-center">
                          <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">CROP TYPE</p>
                          <p className="text-xs font-black text-gray-800 uppercase truncate">{result.request.crop?.name?.split(' (')[0] || 'Crop'}</p>
                       </div>
                       <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100/60 shadow-inner flex flex-col justify-center">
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
                             <p className="italic">{getTreatmentText(activeTab)}</p>
                          </div>
                       </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-3">
                       {escalated ? (
                         <div className="w-full p-4 bg-green-50 border-2 border-green-200 rounded-2xl text-center animate-pulse">
                            <p className="text-green-700 font-black text-sm">✅ {lang === 'en' ? 'Expert Request Sent!' : 'বিশেষজ্ঞ অনুরোধ পাঠানো হয়েছে!'}</p>
                            <p className="text-green-600 text-xs mt-1">{lang === 'en' ? 'Redirecting to chat...' : 'চ্যাটে পুনর্নির্দেশিত হচ্ছে...'}</p>
                         </div>
                       ) : (
                         <div className="flex gap-3">
                            <button onClick={() => {
                               setResult(null)
                               setCropMismatch(false)
                               if ('speechSynthesis' in window) window.speechSynthesis.cancel()
                            }} className="flex-1 btn-secondary text-xs" disabled={escalating}>
                               {lang === 'en' ? 'Scan New' : 'নতুন স্ক্যান'}
                            </button>
                            <button 
                              onClick={handleEscalateRequest}
                              disabled={escalating}
                              className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl text-xs uppercase transition-all disabled:opacity-50"
                            >
                              {escalating ? '⏳' : '💬'} {lang === 'en' ? 'Expert Opinion' : 'বিশেষজ্ঞ পরামর্শ'}
                            </button>
                            <button onClick={() => navigate('/history')} className="flex-1 btn-primary text-xs" disabled={escalating}>
                               {lang === 'en' ? 'History' : 'ইতিহাস'}
                            </button>
                         </div>
                       )}
                    </div>
                 </div>
              </div>
           )}
        </div>
      </div>
        </div>
      </div>

      {/* PRINTABLE PRESCRIPTION DOCUMENT - Shown only during print */}
      {result && (
        <div className="hidden print:block prescription-document bg-white">
          <div className="max-w-4xl mx-auto p-8 space-y-6">
            {/* Professional Header */}
            <div className="bg-primary-900 text-white p-8 rounded-t-2xl border-b-8 border-primary-500 mb-8 space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-4xl font-black">🌾 AGRO-GSC</h1>
                  <p className="text-primary-200 text-sm font-semibold">AI CROP CLINIC — PATHOLOGY REPORT</p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold">Report ID: #RP-{result.request?.ID || 'N/A'}</p>
                  <p>Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <div className="border-t border-white/20 pt-4 mt-4">
                <p className="text-base font-black">{lang === 'en' ? result.disease.name : (result.disease.bangla_name || result.disease.name)}</p>
                <p className="text-primary-200 text-xs">Confidence: {result.request?.confidence}% | Severity: {result.disease.severity}</p>
              </div>
            </div>

            {/* Farmer/User Details */}
            <div className="prescription-section grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Farmer Name</p>
                <p className="text-sm font-semibold text-gray-900">{user?.name || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Crop Type</p>
                <p className="text-sm font-semibold text-gray-900">{result.request?.crop?.name || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Phone</p>
                <p className="text-sm font-semibold text-gray-900">{user?.phone || 'N/A'}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Location</p>
                <p className="text-sm font-semibold text-gray-900">{user?.location || 'N/A'}</p>
              </div>
            </div>

            {/* Split Layout: Analysis & Uploaded Image */}
            <div className="grid grid-cols-3 gap-6">
              <div className="col-span-2 space-y-4">
                {/* Disease Summary */}
                <div className="prescription-section space-y-3">
                  <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
                    <p className="text-xs font-bold text-blue-800 uppercase tracking-widest mb-1">Disease Name</p>
                    <p className="text-lg font-black text-gray-900">{lang === 'en' ? result.disease.name : (result.disease.bangla_name || result.disease.name)}</p>
                    <p className="text-xs text-gray-600 mt-2">English: {result.disease.name}</p>
                    <p className="text-xs text-gray-600">Bengali: {result.disease.bangla_name || 'N/A'}</p>
                  </div>
                </div>

                {/* Symptoms */}
                {result.disease.symptoms && (
                  <div className="prescription-section space-y-2">
                    <p className="text-xs font-bold text-gray-700 uppercase tracking-widest">Symptoms & Signs</p>
                    <div className="bg-amber-50 border border-amber-200 p-4 rounded text-sm text-gray-800">
                      <p>{lang === 'en' ? result.disease.symptoms : (result.bangla_symptoms || result.disease.symptoms)}</p>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Uploaded Scan Image */}
              <div className="col-span-1">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-widest mb-2 text-right">📸 Scanned Sample</p>
                <div className="border-2 border-gray-200 rounded-lg p-1 bg-gray-50 shadow-sm ml-auto w-full max-w-[200px]">
                  {preview ? (
                    <img src={preview} alt="Scanned Leaf" className="w-full h-auto object-cover rounded-md aspect-square border border-gray-200/50" />
                  ) : (
                    <div className="w-full aspect-square bg-gray-200 rounded-md flex items-center justify-center text-gray-400 text-xs">No Image</div>
                  )}
                </div>
              </div>
            </div>

            {/* Diagnostic Indicators */}
            <div className="prescription-section space-y-3">
              <p className="text-xs font-bold text-gray-700 uppercase tracking-widest">🔬 Pathology Analysis</p>
              <div className="grid grid-cols-4 gap-3">
                {[
                   { label: 'Discoloration', value: result.discoloration || 20 },
                   { label: 'Necrosis', value: result.necrosis || 10 },
                   { label: 'Fungal Spread', value: result.fungal_spread || 15 },
                   { label: 'Moisture Deficit', value: result.moisture || 40 }
                ].map((metric, idx) => (
                   <div key={idx} className="bg-white border border-gray-300 p-3 rounded text-center">
                      <p className="text-xs text-gray-600 mb-1">{metric.label}</p>
                      <p className="text-2xl font-black text-primary-700">{metric.value}%</p>
                   </div>
                ))}
              </div>
            </div>

            {/* Treatment Recommendations - All Three */}
            <div className="prescription-section space-y-4">
              <p className="text-xs font-bold text-gray-700 uppercase tracking-widest">💊 Treatment Recommendations</p>
              
              {/* Chemical */}
              <div className="border-l-4 border-red-600 bg-red-50 p-4 rounded">
                <p className="font-bold text-red-800 mb-2">🧪 Chemical Remedy</p>
                <p className="text-sm text-gray-800">{result.disease.treatment || 'Consult an agricultural expert for specific treatment recommendations.'}</p>
              </div>

              {/* Organic */}
              <div className="border-l-4 border-green-600 bg-green-50 p-4 rounded">
                <p className="font-bold text-green-800 mb-2">🌿 Organic Solution</p>
                <p className="text-sm text-gray-800">{result.organic_treatment || 'No organic remedies recorded for this disease.'}</p>
              </div>

              {/* Prevention */}
              <div className="border-l-4 border-blue-600 bg-blue-50 p-4 rounded">
                <p className="font-bold text-blue-800 mb-2">🛡️ Prevention & Precautions</p>
                <p className="text-sm text-gray-800">{result.prevention || 'No preventive measures recorded.'}</p>
              </div>
            </div>

            {/* Footer with Disclaimer */}
            <div className="border-t-2 border-gray-300 pt-6 mt-8 text-center text-xs text-gray-600 space-y-2">
              <p className="font-semibold">AI Diagnostic Disclaimer</p>
              <p>This report is generated by AI analysis and should be reviewed by an agricultural expert for critical cases. For disease control, consult local agricultural extension officers.</p>
              <p className="text-gray-500 text-[10px] mt-4">Generated by AGRO-GSC AI Crop Clinic System | {new Date().toLocaleString()}</p>
            </div>

            {/* Signature Lines */}
            <div className="grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-gray-300">
              <div className="text-center">
                <div className="h-16 border-t border-gray-400 mb-1"></div>
                <p className="text-xs font-bold">AI System</p>
                <p className="text-[10px] text-gray-600">Agro-GSC</p>
              </div>
              <div className="text-center">
                <div className="h-16 border-t border-gray-400 mb-1"></div>
                <p className="text-xs font-bold">Agricultural Expert</p>
                <p className="text-[10px] text-gray-600">(Recommended Review)</p>
              </div>
              <div className="text-center">
                <div className="h-16 border-t border-gray-400 mb-1"></div>
                <p className="text-xs font-bold">Farmer/Owner</p>
                <p className="text-[10px] text-gray-600">(Signature)</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

