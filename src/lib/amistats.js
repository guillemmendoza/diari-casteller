import { supabase, supabaseEnabled } from './supabase'

// Les amistats es guarden amb els dos ids ordenats (usuari_a < usuari_b)
// perquè cada parella tingui una sola fila, independentment de qui
// l'hagi sol·licitada.
function parell(a, b) {
  return a < b ? [a, b] : [b, a]
}

export async function cercarUsuaris(userId, text) {
  if (!supabaseEnabled || !text.trim()) return []
  const q = text.trim()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, nom, cognom, usuari, colles_membre')
    .or(`nom.ilike.%${q}%,cognom.ilike.%${q}%,usuari.ilike.%${q}%`)
    .neq('id', userId)
    .limit(20)
  if (error) throw error
  return data
}

export async function enviarSollicitud(userId, altreId) {
  const [usuari_a, usuari_b] = parell(userId, altreId)
  const { error } = await supabase.from('amistats').insert({
    usuari_a,
    usuari_b,
    sollicitat_per: userId,
    estat: 'pendent',
  })
  if (error) throw error
}

export async function acceptarSollicitud(userId, altreId) {
  const [usuari_a, usuari_b] = parell(userId, altreId)
  const { error } = await supabase
    .from('amistats')
    .update({ estat: 'acceptada' })
    .eq('usuari_a', usuari_a)
    .eq('usuari_b', usuari_b)
  if (error) throw error
}

// Serveix tant per rebutjar una sol·licitud pendent com per deixar de
// ser amics d'algú amb qui ja ho eres.
export async function eliminarAmistat(userId, altreId) {
  const [usuari_a, usuari_b] = parell(userId, altreId)
  const { error } = await supabase.from('amistats').delete().eq('usuari_a', usuari_a).eq('usuari_b', usuari_b)
  if (error) throw error
}

// Retorna { amics, rebudes, enviades } amb el perfil (nom, colla) de
// l'altra persona ja inclòs, llest per pintar.
export async function llistarAmistats(userId) {
  if (!supabaseEnabled || !userId) return { amics: [], rebudes: [], enviades: [] }

  const { data, error } = await supabase
    .from('amistats')
    .select('*')
    .or(`usuari_a.eq.${userId},usuari_b.eq.${userId}`)
  if (error) throw error

  const altresIds = data.map((a) => (a.usuari_a === userId ? a.usuari_b : a.usuari_a))

  let perfils = {}
  if (altresIds.length) {
    const { data: dadesPerfils, error: errPerfils } = await supabase
      .from('profiles')
      .select('id, nom, cognom, usuari, colles_membre')
      .in('id', altresIds)
    if (errPerfils) throw errPerfils
    perfils = Object.fromEntries(dadesPerfils.map((p) => [p.id, p]))
  }

  const amics = []
  const rebudes = []
  const enviades = []
  for (const a of data) {
    const altreId = a.usuari_a === userId ? a.usuari_b : a.usuari_a
    const perfil = perfils[altreId] || { id: altreId, nom: 'Algú', colles_membre: [] }
    if (a.estat === 'acceptada') amics.push(perfil)
    else if (a.sollicitat_per === userId) enviades.push(perfil)
    else rebudes.push(perfil)
  }
  return { amics, rebudes, enviades }
}
