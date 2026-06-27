import { supabase, supabaseEnabled } from './supabase'
import { desarPerfilLocal } from './profile'

// En mode de mentida (sense claus de Supabase configurades) no hi ha
// sessions reals: es manté una "sessió" senzilla a localStorage, igual
// que ja fèiem abans, però ara passant també pel formulari de nom+colla.
const KEY_SESSIO_MENTIDA = 'diari_casteller_sessio_mentida'
const SESSIO_LOCAL = { user: { id: 'local', email: 'mentida@local' } }

export async function obtenirSessio() {
  if (!supabaseEnabled) {
    return localStorage.getItem(KEY_SESSIO_MENTIDA) ? SESSIO_LOCAL : null
  }
  const { data } = await supabase.auth.getSession()
  return data.session
}

// Subscriu-se a canvis de sessió. Retorna una funció per desubscriure's.
export function escoltaCanvisSessio(callback) {
  if (!supabaseEnabled) {
    callback(localStorage.getItem(KEY_SESSIO_MENTIDA) ? SESSIO_LOCAL : null)
    return () => {}
  }
  const { data } = supabase.auth.onAuthStateChange((_event, session) => callback(session))
  return () => data.subscription.unsubscribe()
}

export async function registrar({ email, password, nom, cognom, usuari, collesMembre = [], collesSeguides = [] }) {
  if (!supabaseEnabled) {
    localStorage.setItem(KEY_SESSIO_MENTIDA, '1')
    desarPerfilLocal({ nom, cognom, usuari, collesMembre, collesSeguides })
    return { session: SESSIO_LOCAL, user: SESSIO_LOCAL.user }
  }
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  if (data.user) {
    const { error: errPerfil } = await supabase.from('profiles').upsert({
      id: data.user.id,
      nom,
      cognom,
      usuari: usuari?.trim().toLowerCase(),
      colles_membre: collesMembre,
      colles_seguides: collesSeguides,
    })
    if (errPerfil) {
      if (errPerfil.code === '23505') throw new Error('Aquest nom d\'usuari ja existeix. Tria\'n un altre.')
      throw errPerfil
    }
  }
  return data
}

export async function iniciarSessio({ email, password }) {
  if (!supabaseEnabled) {
    localStorage.setItem(KEY_SESSIO_MENTIDA, '1')
    return { session: SESSIO_LOCAL, user: SESSIO_LOCAL.user }
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function tancarSessio() {
  if (!supabaseEnabled) {
    localStorage.removeItem(KEY_SESSIO_MENTIDA)
    return
  }
  await supabase.auth.signOut()
}
