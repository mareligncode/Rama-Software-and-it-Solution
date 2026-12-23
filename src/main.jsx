import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { supabase } from '@/integrations/supabase/client'
import './index.css'
import App from './App.jsx'
import AdminPage from './routes/Admin.jsx'
import EmployeeDashboard from './routes/Employee.jsx'
import Plan from './routes/Plan.jsx'
import Notes from './routes/Notes.jsx'
import Careers from './routes/Careers.jsx'
import Internships from './routes/Internships.jsx'
import News from './routes/News.jsx'
import Events from './routes/Events.jsx'
import PostDetail from './routes/PostDetail.jsx'
import PrivacyPolicy from './routes/PrivacyPolicy.jsx'
import TermsOfService from './routes/TermsOfService.jsx'
import VerifyDocument from './routes/VerifyDocument.jsx'
import ProjectControl from './routes/ProjectControl.jsx'
import { useRouteSeo } from './hooks/useRouteSeo.js'

function RouteSeoManager() {
  useRouteSeo()
  return null
}

// Auto-redirect path-based verification URLs to HashRouter format
if (typeof window !== "undefined" && window.location.pathname) {
  const p = window.location.pathname
  if (p.includes("/verify") || p.includes("/payment-letter")) {
    const search = window.location.search || ""
    const hash = window.location.hash || ""
    if (!hash.includes("verify") && !hash.includes("payment-letter")) {
      const parts = p.split("/").filter(Boolean)
      const lastPart = parts[parts.length - 1]
      const idFromPath = lastPart && lastPart !== "verify" && lastPart !== "payment-letter" ? lastPart : ""
      const query = search ? search : idFromPath ? `?id=${idFromPath}` : ""
      window.location.replace(`${window.location.origin}/#/verify${query}`)
    }
  }
}

const queryClient = new QueryClient()

const DEFAULT_PAUSE_MESSAGE =
  'This application is currently paused for maintenance or updates. Please check back shortly.'

function ProjectPauseGate({ children }) {
  const location = useLocation()
  const [remotePaused, setRemotePaused] = useState(false)
  const [remoteMessage, setRemoteMessage] = useState('')
  const [localPaused, setLocalPaused] = useState(() => {
    try {
      return Boolean(window.__PROJECT_PAUSED__) || localStorage.getItem('rama_project_paused') === 'true'
    } catch {
      return Boolean(window.__PROJECT_PAUSED__)
    }
  })
  const [localMessage, setLocalMessage] = useState(() => {
    try {
      return localStorage.getItem('rama_project_pause_message') || ''
    } catch {
      return ''
    }
  })

  useEffect(() => {
    let active = true

    async function fetchSiteStatus() {
      try {
        const { data, error } = await supabase
          .from('site_status')
          .select('is_paused, pause_message')
          .eq('id', 1)
          .maybeSingle()
        if (!error && data && active) {
          setRemotePaused(Boolean(data.is_paused))
          if (data.pause_message) {
            setRemoteMessage(data.pause_message)
          }
        }
      } catch {
        // Ignore if table not yet migrated
      }
    }

    fetchSiteStatus()

    const channel = supabase
      .channel('site_status_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_status', filter: 'id=eq.1' },
        (payload) => {
          if (active && payload?.new) {
            if (typeof payload.new.is_paused === 'boolean') {
              setRemotePaused(payload.new.is_paused)
            }
            if (typeof payload.new.pause_message === 'string') {
              setRemoteMessage(payload.new.pause_message)
            }
          }
        },
      )
      .subscribe()

    const onStorage = (e) => {
      if (e.key === 'rama_project_paused') {
        setLocalPaused(Boolean(window.__PROJECT_PAUSED__) || e.newValue === 'true')
      }
      if (e.key === 'rama_project_pause_message') {
        setLocalMessage(e.newValue || '')
      }
    }
    window.addEventListener('storage', onStorage)

    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
      supabase.removeChannel(channel)
    }
  }, [])

  const isControlRoute = location.pathname === '/ma/yo/prote'
  const isPaused = !isControlRoute && (localPaused || remotePaused)
  const displayMessage = remoteMessage || localMessage || DEFAULT_PAUSE_MESSAGE

  if (isPaused) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-[#071B3B] via-slate-900 to-slate-800 text-slate-100 text-center">
        <div className="max-w-md w-full bg-slate-900/80 border border-slate-700/60 rounded-3xl p-10 shadow-2xl backdrop-blur-xl">
          <div className="size-14 mx-auto mb-5 rounded-2xl bg-blue-500/15 border border-blue-500/35 flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="6" y="4" width="4" height="16" rx="1"></rect>
              <rect x="14" y="4" width="4" height="16" rx="1"></rect>
            </svg>
          </div>
          <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-blue-300 bg-blue-500/15 border border-blue-500/30 px-3 py-1 rounded-full mb-4">
            Project Paused
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight text-white mb-3">
            RAMA Software
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            {displayMessage}
          </p>
        </div>
      </div>
    )
  }

  return children
}

if (typeof window === "undefined" || !window.__IS_PROJECT_PAUSED__) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <HashRouter>
          <RouteSeoManager />
          <ProjectPauseGate>
            <Routes>
              <Route path="/ma/yo/prote" element={<ProjectControl />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/employee" element={<EmployeeDashboard />} />
              <Route path="/verify" element={<VerifyDocument />} />
              <Route path="/verify/:id" element={<VerifyDocument />} />
              <Route path="/payment-letter/:id" element={<VerifyDocument />} />
              <Route path="/verify-letter/:id" element={<VerifyDocument />} />
              <Route path="/plan" element={<Plan />} />
              <Route path="/notes" element={<Notes />} />
              <Route path="/careers" element={<Careers />} />
              <Route path="/internships" element={<Internships />} />
              <Route path="/news" element={<News />} />
              <Route path="/events" element={<Events />} />
              <Route path="/updates/:slug" element={<PostDetail />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              <Route path="/" element={<App />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ProjectPauseGate>
        </HashRouter>
        <Toaster />
      </QueryClientProvider>
    </StrictMode>,
  )
}
