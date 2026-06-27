import { createContext, useContext, useEffect, useState } from 'react'
import { obtenirSessio, escoltaCanvisSessio, tancarSessio as tancarSessioLib } from '../lib/auth'
import { obtenirPerfil } from '../lib/profile'
import { supabaseEnabled } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // session === undefined  -> encara carregant
  // session === null       -> ningú ha iniciat sessió
  const [session, setSession] = useState(undefined)
  const [perfil, setPerfil] = useState(null)

  async function carregaPerfil(sessioActual) {
    if (sessioActual?.user) {
      const p = await obtenirPerfil(sessioActual.user.id)
      setPerfil(p)
    } else {
      setPerfil(null)
    }
  }

  useEffect(() => {
    let actiu = true
    obtenirSessio().then((s) => {
      if (!actiu) return
      setSession(s)
      carregaPerfil(s)
    })
    const desubscriu = escoltaCanvisSessio((s) => {
      if (!actiu) return
      setSession(s)
      carregaPerfil(s)
    })
    return () => {
      actiu = false
      desubscriu()
    }
  }, [])

  async function refrescaPerfil() {
    await carregaPerfil(session)
  }

  async function tancarSessio() {
    await tancarSessioLib()
    setSession(null)
    setPerfil(null)
  }

  const value = {
    session,
    userId: session?.user?.id ?? null,
    perfil,
    carregant: session === undefined,
    autenticat: Boolean(session),
    supabaseEnabled,
    refrescaPerfil,
    tancarSessio,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth() s\'ha de fer servir dins de <AuthProvider>')
  return ctx
}
