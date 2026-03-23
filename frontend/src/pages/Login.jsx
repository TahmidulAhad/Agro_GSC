import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import useStore from '../store/useStore'

export default function Login() {
  const [formData, setFormData] = useState({ phone: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { setAuth, lang } = useStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { data } = await authAPI.login(formData)
      setAuth(data.user, data.token)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 animate-fade">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-lift border border-gray-100 overflow-hidden">
        <div className="bg-primary-700 p-8 text-white text-center">
          <h2 className="text-2xl font-black mb-2">{lang === 'en' ? 'Welcome Back' : 'স্বাগতম'}</h2>
          <p className="text-xs text-primary-100 opacity-80 uppercase tracking-widest">{lang === 'en' ? 'Sign in to Agro-GSC' : 'এগ্রো-জিএসসিতে লগইন করুন'}</p>
        </div>
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && <div className="p-3 bg-red-50 text-red-600 text-xs font-bold rounded-xl border border-red-100">{error}</div>}
          
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest ml-1">{lang === 'en' ? 'Phone Number' : 'ফোন নম্বর'}</label>
            <input
              type="text"
              required
              className="input"
              placeholder="017xxxxxxxx"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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

          <button
            disabled={loading}
            type="submit"
            className="w-full btn-primary py-4 text-base mt-2 flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              lang === 'en' ? 'Sign In' : 'প্রবেশ করুন'
            )}
          </button>

          <p className="text-center text-sm text-gray-500">
            {lang === 'en' ? "Don't have an account?" : "অ্যাকাউন্ট নেই?"}{' '}
            <Link to="/register" className="text-primary-700 font-black hover:underline">{lang === 'en' ? 'Create Account' : 'নতুন অ্যাকাউন্ট তৈরি করুন'}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
