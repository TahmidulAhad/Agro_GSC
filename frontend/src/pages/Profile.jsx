import { useState } from 'react'
import useStore from '../store/useStore'

export default function Profile() {
  const { user, updateUser, token, lang } = useStore()
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    language: user?.language || 'en',
  })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const t = {
    title: lang === 'en' ? 'My Profile' : 'আমার প্রোফাইল',
    name: lang === 'en' ? 'Full Name' : 'পূর্ণ নাম',
    phone: lang === 'en' ? 'Phone Number' : 'ফোন নম্বর',
    location: lang === 'en' ? 'Location' : 'লোকেশন',
    language: lang === 'en' ? 'Preferred Language' : 'পছন্দের ভাষা',
    save: lang === 'en' ? 'Save Changes' : 'পরিবর্তন সংরক্ষণ করুন',
    success: lang === 'en' ? 'Profile updated successfully!' : 'প্রোফাইল সফলভাবে আপডেট হয়েছে!',
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    try {
      const res = await fetch('http://localhost:8080/api/users/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })
      const data = await res.json()
      if (res.ok) {
        updateUser(data.user)
        setMessage(t.success)
      } else {
        setError(data.error || 'Failed to update profile')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    }
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t.title}</h2>
      {message && <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg text-sm">{message}</div>}
      {error && <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.name}</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.phone}</label>
          <input
            type="tel"
            required
            value={formData.phone}
            onChange={e => setFormData({...formData, phone: e.target.value})}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.location}</label>
          <input
            type="text"
            value={formData.location}
            onChange={e => setFormData({...formData, location: e.target.value})}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            placeholder={lang === 'en' ? 'e.g. Dhaka, Bangladesh' : 'যেমন: ঢাকা, বাংলাদেশ'}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">{t.language}</label>
          <select
            value={formData.language}
            onChange={e => setFormData({...formData, language: e.target.value})}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          >
            <option value="en">English</option>
            <option value="bn">বাংলা</option>
          </select>
        </div>

        <button type="submit" className="w-full btn-primary py-2 mt-4">
          {t.save}
        </button>
      </form>
    </div>
  )
}
