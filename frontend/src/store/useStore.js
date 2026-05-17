import { create } from 'zustand'

const useStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('agro_user') || 'null'),
  token: localStorage.getItem('agro_token') || null,
  lang: localStorage.getItem('agro_lang') || 'en',

  setAuth: (user, token) => {
    localStorage.setItem('agro_user', JSON.stringify(user))
    localStorage.setItem('agro_token', token)
    set({ user, token })
  },
  updateUser: (user) => {
    localStorage.setItem('agro_user', JSON.stringify(user))
    set({ user })
  },
  logout: () => {
    localStorage.removeItem('agro_user')
    localStorage.removeItem('agro_token')
    set({ user: null, token: null })
  },
  toggleLang: () => set((s) => {
    const next = s.lang === 'en' ? 'bn' : 'en'
    localStorage.setItem('agro_lang', next)
    return { lang: next }
  }),
}))

export default useStore
