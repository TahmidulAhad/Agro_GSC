import { Link } from 'react-router-dom'
import useStore from '../store/useStore'

export default function Footer() {
  const { lang } = useStore()
  return (
    <footer className="bg-primary-900 text-white mt-16 print:hidden">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🌱</span>
              <span className="font-black text-xl">Agro-GSC</span>
            </div>
            <p className="text-primary-300 text-sm leading-relaxed">
              AI-powered crop disease detection and real-time market analytics for Bangladeshi farmers.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-3 text-primary-200">Quick Links</h4>
            <div className="space-y-2 text-sm text-primary-300">
              <Link to="/" className="block hover:text-white transition">Home</Link>
              <Link to="/market" className="block hover:text-white transition">Market Prices</Link>
              <Link to="/about" className="block hover:text-white transition">About Project</Link>
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-3 text-primary-200">{lang === 'en' ? 'SDP-02 Project' : 'এসডিপি-০২ প্রজেক্ট'}</h4>
            <p className="text-sm text-primary-300">{lang === 'en' ? 'BGC Trust University Bangladesh' : 'বিজিসি ট্রাস্ট বিশ্ববিদ্যালয় বাংলাদেশ'}</p>
            <p className="text-sm text-primary-300">{lang === 'en' ? 'Dept. of CSE' : 'সিএসই বিভাগ'}</p>
          </div>
        </div>
        <div className="border-t border-primary-800 mt-8 pt-6 text-center text-xs text-primary-400">
          © 2026 Agro-GSC. {lang === 'en' ? 'SDP-02 Academic Project — BGC Trust University Bangladesh.' : 'এসডিপি-০২ একাডেমিক প্রজেক্ট — বিজিসি ট্রাস্ট বিশ্ববিদ্যালয় বাংলাদেশ।'}
        </div>
      </div>
    </footer>
  )
}
