import { useState, useEffect } from 'react'
import { cropAPI } from '../services/api'
import useStore from '../store/useStore'

export default function Diseases() {
  const [diseases, setDiseases] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCrop, setSelectedCrop] = useState('All')
  const [selectedDisease, setSelectedDisease] = useState(null)
  const { lang } = useStore()

  useEffect(() => {
    cropAPI.getDiseases()
      .then(res => {
        setDiseases(res.data.diseases || [])
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching diseases:', err)
        setLoading(false)
      })
  }, [])

  // Get list of unique crop names for the filter dropdown
  const cropsList = ['All', ...new Set(diseases.map(d => d.Crop?.name).filter(Boolean))]

  const filteredDiseases = diseases.filter(d => {
    const matchesSearch = 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (d.bangla_name && d.bangla_name.includes(searchQuery)) ||
      (d.symptoms && d.symptoms.toLowerCase().includes(searchQuery.toLowerCase()))
    
    const matchesCrop = selectedCrop === 'All' || d.Crop?.name === selectedCrop

    return matchesSearch && matchesCrop
  })

  const getSeverityBadgeColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200'
      case 'low':
        return 'bg-green-50 text-green-700 border-green-200'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const t = {
    en: {
      title: "Crop Diseases Library",
      subtitle: "Browse and study common crop plant pathologies & remedies",
      searchPlaceholder: "Search diseases, symptoms...",
      filterAll: "All Crops",
      noResults: "No diseases found matching your filters.",
      severity: "Severity",
      symptoms: "Symptoms",
      treatments: "Treatment Recommendations",
      chemical: "Chemical Remedy",
      organic: "Organic Solution",
      prevention: "Prevention & Precautions",
      close: "Close",
      viewDetails: "View Remedies",
      crop: "Crop Category"
    },
    bn: {
      title: "ফসলের রোগ তথ্য কোষ",
      subtitle: "ফসলের সাধারণ রোগ বালাই, লক্ষণ এবং এর সমাধান সমুহ জানুন",
      searchPlaceholder: "রোগের নাম বা লক্ষণ দিয়ে খুঁজুন...",
      filterAll: "সকল ফসল",
      noResults: "কোনো রোগ খুঁজে পাওয়া যায়নি।",
      severity: "তীব্রতা",
      symptoms: "লক্ষণসমূহ",
      treatments: "চিকিৎসা ও সমাধানসমূহ",
      chemical: "রাসায়নিক প্রতিকার",
      organic: "জৈবিক সমাধান",
      prevention: "প্রতিরোধ ও সতর্কতা",
      close: "বন্ধ করুন",
      viewDetails: "প্রতিকার দেখুন",
      crop: "ফসলের ধরন"
    }
  }[lang]

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-fade">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 border-b border-gray-100 pb-8">
        <div>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 mb-2">{t.title}</h1>
          <p className="text-primary-600 font-bold uppercase tracking-widest text-[10px] md:text-xs">{t.subtitle}</p>
          <div className="w-24 h-2 bg-amber-400 mt-4 rounded-full"></div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="md:col-span-2">
          <input
            type="text"
            className="input !py-4 shadow-sm"
            placeholder={t.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div>
          <select
            className="input !py-4 cursor-pointer shadow-sm bg-white"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
          >
            {cropsList.map(crop => (
              <option key={crop} value={crop}>
                {crop === 'All' ? t.filterAll : crop}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Disease Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-gray-50 rounded-3xl animate-pulse border border-gray-100"></div>
          ))}
        </div>
      ) : filteredDiseases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDiseases.map((d) => (
            <div 
              key={d.ID} 
              className="bg-white rounded-3xl border border-gray-100 p-6 flex flex-col justify-between hover:shadow-lift hover:border-primary-300 transition-all duration-300 group shadow-sm"
            >
              <div>
                <div className="flex justify-between items-center mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-primary-50 text-primary-800 border border-primary-100">
                    <span className="text-base">{d.Crop?.emoji || '🌱'}</span>
                    <span>{d.Crop?.name}</span>
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${getSeverityBadgeColor(d.severity)}`}>
                    {t.severity}: {d.severity}
                  </span>
                </div>

                <h3 className="text-xl font-black text-gray-900 group-hover:text-primary-700 transition-colors duration-200 leading-tight mb-2">
                  {lang === 'en' ? d.name : (d.bangla_name || d.name)}
                </h3>
                {lang === 'bn' && d.bangla_name && (
                  <p className="text-xs text-gray-400 font-bold mb-4">{d.name}</p>
                )}

                <p className="text-xs text-gray-500 leading-relaxed line-clamp-3 mb-6">
                  {lang === 'en' ? d.symptoms : (d.bangla_symptoms || d.symptoms)}
                </p>
              </div>

              <button 
                onClick={() => setSelectedDisease(d)}
                className="w-full btn-secondary text-xs uppercase tracking-wider font-black !py-3 rounded-xl hover:bg-primary-700 hover:text-white transition-colors duration-300 shadow-sm"
              >
                {t.viewDetails} →
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
          <span className="text-6xl block mb-4 grayscale opacity-30">🔍</span>
          <p className="text-gray-400 font-bold italic">{t.noResults}</p>
        </div>
      )}

      {/* Detailed Modal Window */}
      {selectedDisease && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade">
          <div className="bg-white rounded-3xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden shadow-lift border border-gray-100 animate-slide">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-primary-950 to-emerald-900 text-white p-6 flex justify-between items-center relative overflow-hidden flex-shrink-0">
              <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/5 rounded-full"></div>
              <div className="relative z-10 flex items-center gap-3">
                <span className="text-4xl bg-white/10 w-14 h-14 rounded-2xl flex items-center justify-center border border-white/20">
                  {selectedDisease.Crop?.emoji || '🌱'}
                </span>
                <div>
                  <h2 className="text-2xl font-black leading-tight">
                    {lang === 'en' ? selectedDisease.name : (selectedDisease.bangla_name || selectedDisease.name)}
                  </h2>
                  <p className="text-[10px] text-primary-200 font-bold uppercase tracking-widest mt-1">
                    {t.crop}: {selectedDisease.Crop?.name} | {t.severity}: {selectedDisease.severity}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedDisease(null)}
                className="bg-white/10 hover:bg-white/20 text-white w-10 h-10 rounded-full flex items-center justify-center text-lg font-black transition-transform active:scale-95 z-10"
              >
                ✕
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-gray-50 custom-scrollbar text-sm text-gray-800">
              {/* Symptoms Block */}
              <div className="space-y-2">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.symptoms}</h3>
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm leading-relaxed text-sm">
                  <p>{lang === 'en' ? selectedDisease.symptoms : (selectedDisease.bangla_symptoms || selectedDisease.symptoms)}</p>
                </div>
              </div>

              {/* Treatment recommendations */}
              <div className="space-y-4">
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">{t.treatments}</h3>
                
                {/* Chemical */}
                <div className="border-l-4 border-red-500 bg-white p-5 rounded-r-2xl border border-gray-100 shadow-sm">
                  <h4 className="font-black text-red-800 flex items-center gap-2 mb-2 text-xs uppercase tracking-wide">
                    <span>🧪</span> {t.chemical}
                  </h4>
                  <p className="leading-relaxed">
                    {lang === 'en' 
                      ? (selectedDisease.treatment || 'No chemical remedies recorded.') 
                      : (selectedDisease.bangla_treatment || 'কোন রাসায়নিক প্রতিকার রেকর্ড করা নেই।')}
                  </p>
                </div>

                {/* Organic */}
                <div className="border-l-4 border-green-500 bg-white p-5 rounded-r-2xl border border-gray-100 shadow-sm">
                  <h4 className="font-black text-green-800 flex items-center gap-2 mb-2 text-xs uppercase tracking-wide">
                    <span>🌿</span> {t.organic}
                  </h4>
                  <p className="leading-relaxed">
                    {lang === 'en' 
                      ? (selectedDisease.organic_treatment || 'No organic remedies recorded for this disease.') 
                      : (selectedDisease.bangla_organic || 'কোন জৈবিক প্রতিকার রেকর্ড করা নেই।')}
                  </p>
                </div>

                {/* Prevention */}
                <div className="border-l-4 border-blue-500 bg-white p-5 rounded-r-2xl border border-gray-100 shadow-sm">
                  <h4 className="font-black text-blue-800 flex items-center gap-2 mb-2 text-xs uppercase tracking-wide">
                    <span>🛡️</span> {t.prevention}
                  </h4>
                  <p className="leading-relaxed">
                    {lang === 'en' 
                      ? (selectedDisease.prevention || 'No preventive measures recorded.') 
                      : (selectedDisease.bangla_prevention || 'কোন প্রতিরোধমূলক পরামর্শ রেকর্ড করা নেই।')}
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-white border-t border-gray-100 p-4 flex justify-end flex-shrink-0">
              <button 
                onClick={() => setSelectedDisease(null)}
                className="btn-primary !px-8 text-xs uppercase tracking-wider font-black"
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
