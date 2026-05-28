import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import useStore from '../store/useStore'

export default function Register() {
  const [formData, setFormData] = useState({ name: '', phone: '', password: '', role: 'farmer', location: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setAuth, lang } = useStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await authAPI.register(formData)
      setAuth(data.user, data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[90vh] flex items-center justify-center px-4 py-12 animate-fade">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-lift border border-gray-100 overflow-hidden">
        <div className="bg-primary-700 p-8 text-white text-center">
          <h2 className="text-2xl font-black mb-2">{lang === 'en' ? 'Join Agro-GSC' : 'এগ্রো-জিএসসিতে যোগ দিন'}</h2>
          <p className="text-xs text-primary-100 opacity-80 uppercase tracking-widest">{lang === 'en' ? 'Create a farmer or expert account' : 'নতুন অ্যাকাউন্ট তৈরি করুন'}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {error && <div className="md:col-span-2 p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">{error}</div>}
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'Full Name' : 'পুরো নাম'}</label>
            <input
              type="text"
              required
              className="input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'Phone Number' : 'ফোন নম্বর'}</label>
            <input
              type="text"
              required
              className="input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'Location' : 'অবস্থান'}</label>
            <input
              type="text"
              required
              className="input"
              placeholder="e.g. Mymensingh"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'Password' : 'পাসওয়ার্ড'}</label>
            <input
              type="password"
              required
              className="input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <div className="md:col-span-2 space-y-3 pt-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'I am a...' : 'আমি একজন...'}</label>
            <div className="grid grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'farmer' })}
                className={`p-4 rounded-2xl border-2 transition-all text-center ${formData.role === 'farmer' ? 'border-primary-600 bg-primary-50' : 'border-gray-100 grayscale opacity-60'}`}
              >
                <span className="block text-2xl mb-1">🌾</span>
                <span className="text-sm font-black text-gray-800">{lang === 'en' ? 'Farmer' : 'কৃষক'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'expert' })}
                className={`p-4 rounded-2xl border-2 transition-all text-center ${formData.role === 'expert' ? 'border-amber-500 bg-amber-50' : 'border-gray-100 grayscale opacity-60'}`}
              >
                <span className="block text-2xl mb-1">👨‍🔬</span>
                <span className="text-sm font-black text-gray-800">{lang === 'en' ? 'Expert' : 'বিশেষজ্ঞ'}</span>
              </button>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'admin' })}
                className={`p-4 rounded-2xl border-2 transition-all text-center ${formData.role === 'admin' ? 'border-red-600 bg-red-50' : 'border-gray-100 grayscale opacity-60'}`}
              >
                <span className="block text-2xl mb-1">⚙️</span>
                <span className="text-sm font-black text-gray-800">{lang === 'en' ? 'Admin' : 'অ্যাডমিন'}</span>
              </button>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="md:col-span-2 btn-primary py-4 text-base mt-4 flex items-center justify-center gap-2"
          >
            {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : (lang === 'en' ? 'Create Account' : 'অ্যাকাউন্ট তৈরি করুন')}
          </button>

          <p className="md:col-span-2 text-center text-sm text-gray-500">
            {lang === 'en' ? "Already have an account?" : "ইতিমধ্যেই অ্যাকাউন্ট আছে?"}{' '}
            <Link to="/login" className="text-primary-700 font-black hover:underline">{lang === 'en' ? 'Sign In' : 'প্রবেশ করুন'}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
