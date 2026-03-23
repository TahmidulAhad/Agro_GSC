import useStore from '../store/useStore'

export default function About() {
  const { lang } = useStore()

  const team = [
    { name: "Md. Tahmidul Alam Ahad", id: "230241121", roleEn: "Project Proposal Lead, System Planner & Implementation Lead", roleBn: "প্রজেক্ট প্রপোজাল লিড, সিস্টেম প্ল্যানার এবং ইমপ্লিমেন্টেশন লিড" },
    { name: "Abdur Rahman", id: "230241117", roleEn: "Project Co-Lead & Implementation Coordinator", roleBn: "প্রজেক্ট কো-লিড এবং ইমপ্লিমেন্টেশন কোঅর্ডিনেটর" },
    { name: "Md. Saiful Islam Fahim", id: "230241122", roleEn: "Member", roleBn: "সদস্য" },
    { name: "M. Tawsif Hossain", id: "230241120", roleEn: "Member", roleBn: "সদস্য" },
    { name: "SM. Sayem", id: "230241127", roleEn: "Member", roleBn: "সদস্য" }
  ]

  const en = {
    title: "About Agro-GSC",
    subtitle: "Connecting Village to City through Intelligence",
    desc: "Agro-GSC is an advanced Agro-Tech platform submitted for the Software Development Project – II (SDP-02) at BGC Trust University Bangladesh. It evolves the 'Grameen Service Connect' model into a specialized AI-driven diagnostic and market intelligence system.",
    objectives: [
      "AI Disease Detection with 90%+ target accuracy",
      "Real-time Market Price monitoring via web scraping",
      "Expert-mediated consultation via WebSockets",
      "Bilingual interface designed for rural accessibility"
    ],
    supervisorLabel: "Project Supervisor",
    university: "BGC Trust University Bangladesh",
    dept: "Dept. of Computer Science & Engineering",
    missionTitle: "Our Mission"
  }

  const bn = {
    title: "এগ্রো-জিএসসি সম্পর্কে",
    subtitle: "বুদ্ধিমত্তার মাধ্যমে গ্রামকে শহরের সাথে যুক্ত করা",
    desc: "এগ্রো-জিএসসি হলো বিজিসি ট্রাস্ট বিশ্ববিদ্যালয় বাংলাদেশ-এর সফটওয়্যার ডেভেলপমেন্ট প্রজেক্ট – II (SDP-02) এর জন্য তৈরি একটি উন্নত এগ্রো-টেক প্ল্যাটফর্ম। এটি গ্রামীন সার্ভিস কানেক্ট মডেলকে একটি উন্নত এআই-চালিত রোগ নির্ণয় এবং বাজার বিশ্লেষণ সিস্টেমে রূপান্তরিত করে।",
    objectives: [
      "৯০% এর বেশি নির্ভুলতার সাথে এআই রোগ শনাক্তকরণ",
      "ওয়েব স্ক্র্যাপিংয়ের মাধ্যমে রিয়েল-টাইম বাজার মূল্য পর্যবেক্ষণ",
      "ওয়েবসকেটের মাধ্যমে বিশেষজ্ঞ-চালিত পরামর্শ",
      "গ্রামীণ কৃষকদের জন্য দ্বৈভাষিক ইন্টারফেস"
    ],
    supervisorLabel: "প্রজেক্ট সুপারভাইজার",
    university: "বিজিসি ট্রাস্ট বিশ্ববিদ্যালয় বাংলাদেশ",
    dept: "কম্পিউটার সায়েন্স অ্যান্ড ইঞ্জিনিয়ারিং বিভাগ",
    designation: "প্রভাষক",
    missionTitle: "আমাদের লক্ষ্য"
  }

  const t = lang === 'en' ? en : bn

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 animate-fade">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-black text-primary-900 mb-4">{t.title}</h1>
        <p className="text-lg text-primary-600 font-bold uppercase tracking-widest">{t.subtitle}</p>
        <div className="w-24 h-2 bg-primary-600 mx-auto mt-6 rounded-full"></div>
      </div>

      <div className="grid md:grid-cols-2 gap-12 mb-16">
        <div className="card space-y-6">
          <h2 className="text-2xl font-black text-gray-900">{t.missionTitle}</h2>
          <p className="text-gray-600 leading-relaxed italic border-l-4 border-primary-500 pl-4 bg-primary-50 py-4 pr-4 rounded-r-xl">
            {t.desc}
          </p>
          <ul className="space-y-4">
            {t.objectives.map((obj, i) => (
              <li key={i} className="flex gap-3 text-sm text-gray-700 font-medium">
                <span className="text-primary-600 font-bold">✓</span>
                {obj}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-8">
          <div className="card !bg-primary-900 text-white shadow-lift relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-800 rounded-full -mr-16 -mt-16 opacity-50"></div>
            <div className="relative z-10">
              <p className="text-[10px] text-primary-300 uppercase tracking-widest font-black mb-2">{t.supervisorLabel}</p>
              <p className="text-xl font-black">Md. Asaduzzaman</p>
              <p className="text-xs font-bold text-primary-300 mb-2">{lang === 'en' ? 'Lecturer' : 'প্রভাষক'}</p>
              <p className="text-xs text-primary-300 font-medium">{t.dept}</p>
              <p className="text-xs text-primary-300 font-medium">{t.university}</p>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest ml-4">{lang === 'en' ? 'Project Team' : 'প্রজেক্ট টিম'}</h3>
            <div className="grid gap-3">
              {team.map((member, i) => (
                <div key={i} className="flex items-start justify-between p-4 bg-white rounded-xl border border-gray-100 shadow-sm transition-all hover:bg-primary-50">
                  <div className="flex-1 pr-4">
                    <span className="font-bold block text-gray-800 text-sm">{member.name}</span>
                    <span className="text-[9px] font-bold text-primary-600 uppercase tracking-wide leading-tight block mt-0.5">
                      {lang === 'en' ? member.roleEn : member.roleBn}
                    </span>
                  </div>
                  <span className="text-[10px] font-black text-primary-700 bg-primary-50 px-2 py-1 rounded-md border border-primary-100 flex-shrink-0">
                    ID: {member.id}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
