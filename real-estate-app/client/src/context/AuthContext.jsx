import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001'

const AuthContext = createContext({})

const getAuthErrorMessage = (error) => {
  const message = error?.message || ''

  if (!message) return 'Unable to sign in right now.'
  if (message.includes('Failed to fetch') || message.includes('NetworkError') || message.includes('fetch')) {
    return 'Unable to reach the authentication service. Check your internet connection or Supabase project settings.'
  }
  if (message.includes('Invalid login credentials') || message.includes('invalid login')) {
    return 'Email or password is incorrect.'
  }

  return message
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [token, setToken] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchProfile = async (accessToken) => {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        timeout: 15000,
      })
      setProfile(data)
      setToken(accessToken)
    } catch (err) {
      console.error('fetchProfile failed:', err.message)
      setProfile(null)
      setToken(null)
    }
  }

  useEffect(() => {
    // onAuthStateChange handles all session events including initial load.
    // getSession() is a fallback for the very first render before the event fires.
    let initialHandled = false

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      initialHandled = true
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.access_token)
      } else {
        setProfile(null)
        setToken(null)
      }
      setLoading(false)
    })

    // Safety fallback: if onAuthStateChange doesn't fire quickly, getSession covers it
    const timer = setTimeout(async () => {
      if (initialHandled) return
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.access_token)
      }
      setLoading(false)
    }, 1000)

    return () => {
      subscription.unsubscribe()
      clearTimeout(timer)
    }
  }, [])

  const signIn = async (email, password) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw new Error(getAuthErrorMessage(error))
    } catch (error) {
      throw new Error(getAuthErrorMessage(error))
    }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setProfile(null)
    setToken(null)
  }

  const refreshProfile = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (session) await fetchProfile(session.access_token)
  }

  return (
    <AuthContext.Provider value={{ user, profile, token, loading, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
