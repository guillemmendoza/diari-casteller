import { supabase, supabaseEnabled } from './supabase'
import { mockProfile } from '../data/mockProfile'

const KEY_PERFIL_LOCAL = 'diari_casteller_perfil_local'

function inicialsDe(nom = '', cognom = '') {
  const a = nom.trim()[0]
  const b = cognom.trim()[0]
  return ((a || '') + (b || '')).toUpperCase() || '?'
}

// Mode de mentida: el "perfil" es guarda a localStorage. Si encara no
// se n'ha desat cap (primer cop que s'obre l'app), es fa servir el
// perfil d'exemple de data/mockProfile.js com a valor inicial.
export function desarPerfilLocal({ nom, cognom = '', usuari, collesMembre = [], collesSeguides = [] }) {
  const desDeExistent = JSON.parse(localStorage.getItem(KEY_PERFIL_LOCAL) || 'null')?.desDe
  const perfil = {
    nom,
    cognom,
    usuari,
    inicials: inicialsDe(nom, cognom),
    collesMembre,
    collesSeguides,
    desDe: desDeExistent || new Date().getFullYear(),
  }
  localStorage.setItem(KEY_PERFIL_LOCAL, JSON.stringify(perfil))
  return perfil
}

function obtenirPerfilLocal() {
  const desat = JSON.parse(localStorage.getItem(KEY_PERFIL_LOCAL) || 'null')
  if (desat) return desat
  // Adapta el perfil d'exemple (format antic, una sola colla) al format nou.
  return {
    ...mockProfile,
    cognom: mockProfile.cognom || '',
    usuari: mockProfile.usuari || 'mentida',
    collesMembre: mockProfile.collaMembre ? [mockProfile.collaMembre] : [],
    collesSeguides: mockProfile.collaMembre ? [mockProfile.collaMembre] : [],
  }
}

export async function obtenirPerfil(userId) {
  if (!supabaseEnabled || !userId) return obtenirPerfilLocal()
  if (userId === 'local') return obtenirPerfilLocal()

  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error || !data) return null
  return {
    nom: data.nom,
    cognom: data.cognom || '',
    usuari: data.usuari,
    inicials: inicialsDe(data.nom, data.cognom),
    collesMembre: data.colles_membre || [],
    collesSeguides: data.colles_seguides || [],
    desDe: new Date(data.creat_el).getFullYear(),
  }
}

export async function desarPerfil(userId, { nom, cognom = '', usuari, collesMembre = [], collesSeguides = [] }) {
  if (!supabaseEnabled || !userId || userId === 'local') {
    return desarPerfilLocal({ nom, cognom, usuari, collesMembre, collesSeguides })
  }
  const { error } = await supabase.from('profiles').upsert({
    id: userId,
    nom,
    cognom,
    usuari: usuari?.trim().toLowerCase(),
    colles_membre: collesMembre,
    colles_seguides: collesSeguides,
  })
  if (error) throw traduirErrorPerfil(error)
  return obtenirPerfil(userId)
}

function traduirErrorPerfil(error) {
  if (error.code === '23505' || /usuari/i.test(error.message || '')) {
    return new Error('Aquest nom d\'usuari ja existeix. Tria\'n un altre.')
  }
  return error
}

// Perfils bàsics (nom + usuari + colles) per a una llista d'ids, p. ex. per
// mostrar quins amics han marcat una diada o per cercar gent.
export async function obtenirPerfils(ids) {
  if (!supabaseEnabled || !ids.length) return {}
  const { data, error } = await supabase.from('profiles').select('id, nom, cognom, usuari, colles_membre').in('id', ids)
  if (error) throw error
  return Object.fromEntries(
    data.map((p) => [p.id, { nom: p.nom, cognom: p.cognom, usuari: p.usuari, collesMembre: p.colles_membre || [] }])
  )
}
