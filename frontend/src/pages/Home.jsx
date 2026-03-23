import { Link } from 'react-router-dom'
import useStore from '../store/useStore'

export default function Home() {
  const { lang } = useStore()

  const content = {
    en: {
      heroTitle: "Empowering Rural Farmers with AI",
      heroSubtitle: "Detect crop diseases in seconds and access real-time market insights from across Bangladesh.",
      getStarted: "Get Started",
      viewMarket: "View Market Prices",
      stats: [
        { label: "Farmers Helped", value: "10,000+" },
        { label: "Diseases Detected", value: "25,000+" },
        { label: "Markets Covered", value: "50+" }
      ],
      features: [
        {
          title: "AI Disease Detection",
          desc: "Upload a photo of your crop and our CNN model will identify the disease and suggest 100% organic treatments.",
          icon: "🔍"
        },
        {
          title: "Real-time Analytics",
          desc: "Track daily wholesale and retail prices direct from Department of Agricultural Marketing (DAM) portals.",
          icon: "📊"
        },
        {
          title: "Expert Consultation",
          desc: "Connect with agricultural specialists via real-time WebSocket chat for complex plant pathologies.",
          icon: "👨‍🔬"
        }
      ]
    },
    bn: {
      heroTitle: "এআই দিয়ে কৃষককে শক্তিশালী করা",
      heroSubtitle: "কয়েক সেকেন্ডের মধ্যে ফসলের রোগ শনাক্ত করুন এবং সারা বাংলাদেশের রিয়েল-টাইম বাজারের তথ্য পান।",
      getStarted: "শুরু করুন",
      viewMarket: "বাজার মূল্য দেখুন",
      stats: [
        { label: "সহায়তা প্রাপ্ত কৃষক", value: "১০,০০০+" },
        { label: "রোগ শনাক্ত করা হয়েছে", value: "২৫,০০০+" },
        { label: "আওতাভুক্ত বাজার", value: "৫০+" }
      ],
      features: [
        {
          title: "এআই দিয়ে রোগ শনাক্তকরণ",
          desc: "আপনার ফসলের ছবি আপলোড করুন এবং আমাদের এআই মডেল রোগ শনাক্ত করবে এবং সমাধান দেবে।",
          icon: "🔍"
        },
        {
          title: "রিয়েল-টাইম বাজার বিশ্লেষণ",
          desc: "সরাসরি কৃষি বিপণন অধিদপ্তর থেকে প্রতিদিনের পাইকারি ও খুচরা মূল্য যাচাই করুন।",
          icon: "📊"
        },
        {
          title: "বিশেষজ্ঞ পরামর্শ",
          desc: "জটিল রোগের জন্য রিয়েল-টাইম চ্যাটের মাধ্যমে কৃষি বিশেষজ্ঞদের সাথে যোগাযোগ করুন।",
          icon: "👨‍🔬"
        }
      ]
    }
  }

  const { heroTitle, heroSubtitle, getStarted, viewMarket, stats, features } = content[lang]

  return (
    <div className="animate-fade">
      {/* Hero Section */}
      <section className="hero-gradient text-white py-20 px-4">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <h1 className="text-4xl md:text-6xl font-black leading-tight">
              {heroTitle}
            </h1>
            <p className="text-lg text-primary-100 max-w-lg opacity-90">
              {heroSubtitle}
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link to="/register" className="btn-amber text-lg px-8 py-4">
                {getStarted}
              </Link>
              <Link to="/market" className="glass text-white font-bold px-8 py-4 rounded-xl hover:bg-white/20 transition">
                {viewMarket}
              </Link>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute -inset-4 bg-amber-400/20 rounded-full blur-3xl"></div>
            <div className="relative bg-white/10 backdrop-blur-md p-8 rounded-3xl border border-white/20 shadow-2xl">
              <div className="space-y-6">
                <div className="flex gap-4 items-center mb-4">
                  <div className="w-12 h-12 rounded-full bg-amber-400 flex items-center justify-center text-xl">🌾</div>
                  <div>
                    <p className="text-sm font-bold">Rice Leaf Blast Detected</p>
                    <p className="text-xs opacity-70">Confidence: 94.2%</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-400 w-[94.2%] transition-all duration-1000"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <p className="text-[10px] opacity-70 uppercase tracking-wider">Status</p>
                    <p className="text-sm font-bold text-green-400">Treatment Ready</p>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                    <p className="text-[10px] opacity-70 uppercase tracking-wider">Expert</p>
                    <p className="text-sm font-bold text-primary-300">Available</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="max-w-7xl mx-auto px-4 -mt-10 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="card text-center py-10 hover:shadow-lift transition-all">
              <h3 className="text-4xl font-black text-primary-800 mb-2">{stat.value}</h3>
              <p className="text-gray-500 font-medium uppercase tracking-widest text-xs">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 mb-32">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-black text-gray-900">
            {lang === 'en' ? 'Why Choose Agro-GSC?' : 'কেন এগ্রো-জিএসসি বেছে নিবেন?'}
          </h2>
          <div className="w-24 h-1.5 bg-primary-600 mx-auto rounded-full"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {features.map((f, i) => (
            <div key={i} className="group p-8 rounded-3xl bg-white border border-gray-100 hover:border-primary-200 hover:shadow-lift transition-all duration-300">
              <div className="w-16 h-16 bg-primary-50 text-3xl flex items-center justify-center rounded-2xl mb-8 group-hover:bg-primary-700 group-hover:text-white transition-colors duration-300">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">{f.title}</h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Quotes Section */}
      <section className="bg-primary-50 py-24 px-4 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-100 rounded-full -mr-32 -mt-32 opacity-50"></div>
        <div className="max-w-6xl mx-auto relative z-10 space-y-16">
          {/* Supervisor Quote */}
          <div className="max-w-4xl mx-auto text-center space-y-6">
            <span className="text-4xl text-primary-300 block italic leading-none">"</span>
            <p className="text-base font-medium text-gray-700 leading-relaxed italic px-4">
              {lang === 'en' 
                ? "Agro-GSC creates a bridge where high-performance AI meets the simplicity of rural life, ensuring no farmer suffers total crop loss waiting for a diagnosis."
                : "এগ্রো-জিএসসি এমন একটি সেতুবন্ধন তৈরি করে যেখানে উচ্চ-সম্পন্ন এআই আধুনিক গ্রামীণ জীবনের সাথে মিলিত হয়, নিশ্চিত করে যে কোনো কৃষক রোগ শনাক্তের অপেক্ষায় ফসল হারাবেন না।"}
            </p>
            <div className="pt-4">
              <p className="font-black text-primary-900">Md. Asaduzzaman</p>
              <p className="text-xs font-bold text-primary-600 uppercase tracking-widest">
                {lang === 'en' ? 'Project Supervisor, BGC Trust University Bangladesh' : 'প্রজেক্ট সুপারভাইজার, বিজিসি ট্রাস্ট বিশ্ববিদ্যালয় বাংলাদেশ'}
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-10">
            {/* Leader Quote */}
            <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-sm relative hover:shadow-md transition group">
              <span className="text-4xl text-primary-400 block mb-4 italic">"</span>
              <p className="text-base font-medium text-gray-700 leading-relaxed italic mb-8">
                {lang === 'en'
                  ? "Our goal was to build more than just an app; we built a lifeline that brings elite agricultural expertise to the palm of every Bangladeshi farmer."
                  : "আমাদের লক্ষ্য ছিল কেবল একটি অ্যাপ তৈরি করা নয়; আমরা এমন একটি লাইফলাইন তৈরি করেছি যা প্রতিটি বাংলাদেশী কৃষকের হাতের মুঠোয় উন্নত কৃষি অভিজ্ঞতা নিয়ে আসে।"}
              </p>
              <div className="flex items-center gap-4 border-t border-gray-50 pt-6">
                <div>
                  <p className="font-black text-gray-900 leading-none mb-1">Md. Tahmidul Alam Ahad</p>
                  <p className="text-[10px] font-bold text-primary-600 uppercase tracking-widest leading-tight">
                    {lang === 'en' 
                      ? 'Project Proposal Lead, System Planner & Implementation Lead' 
                      : 'প্রজেক্ট প্রপোজাল লিড, সিস্টেম প্ল্যানার এবং ইমপ্লিমেন্টেশন লিড'}
                  </p>
                </div>
              </div>
            </div>

            {/* Co-Leader Quote */}
            <div className="bg-white p-10 rounded-3xl border border-gray-100 shadow-sm relative hover:shadow-md transition group">
              <span className="text-4xl text-primary-400 block mb-4 italic">"</span>
              <p className="text-base font-medium text-gray-700 leading-relaxed italic mb-8">
                {lang === 'en'
                  ? "By combining real-time market data with AI diagnostics, we ensure transparency and profitability for the small-scale farmers who are the backbone of our nation."
                  : "রিয়েল-টাইম মার্কেট ডেটার সাথে এআই ডায়াগনস্টিকস যুক্ত করে, আমরা সেই ক্ষুদ্র কৃষকদের জন্য স্বচ্ছতা ও লাভ নিশ্চিত করি যারা আমাদের দেশের মেরুদণ্ড।"}
              </p>
              <div className="flex items-center gap-4 border-t border-gray-50 pt-6">
                <div>
                  <p className="font-black text-gray-900 leading-none mb-1">Abdur Rahman</p>
                  <p className="text-[10px] font-bold text-primary-600 uppercase tracking-widest leading-tight">
                    {lang === 'en' 
                      ? 'Project Co-Lead & Implementation Coordinator' 
                      : 'প্রজেক্ট কো-লিড এবং ইমপ্লিমেন্টেশন কোঅর্ডিনেটর'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
