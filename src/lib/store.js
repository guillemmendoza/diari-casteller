import { supabase, supabaseEnabled } from './supabase'

// Mode de mentida: assistencies a localStorage (com abans). Quan hi ha
// Supabase configurat I un usuari identificat, es fa servir la taula
// `assistencia` real, amb una fila per usuari + diada — i els camps
// `public`, `posicio` i `foto_url` guarden la visibilitat, la posició
// concreta (pinya/tronc) i la foto que s'hi hagi penjat.

const KEY = 'diari_casteller_assistencies'

function llegirLocal() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}
function escriureLocal(totes) {
  localStorage.setItem(KEY, JSON.stringify(totes))
}

function usaSupabase(userId) {
  return supabaseEnabled && userId && userId !== 'local'
}

function desDeFila(fila) {
  return {
    rol: fila.rol,
    notes: fila.notes,
    public: fila.public,
    posicio: fila.posicio || null,
    fotoUrl: fila.foto_url || null,
    marcatEl: fila.marcat_el,
  }
}

export async function getAssistencies(userId) {
  if (!usaSupabase(userId)) return llegirLocal()

  const { data, error } = await supabase.from('assistencia').select('*').eq('user_id', userId)
  if (error) throw error
  const mapa = {}
  for (const fila of data) mapa[fila.diada_id] = desDeFila(fila)
  return mapa
}

export async function getAssistencia(userId, diadaId) {
  const totes = await getAssistencies(userId)
  return totes[diadaId] || null
}

// opcions: { notes, public, posicio, fotoUrl }
export async function setAssistencia(userId, diadaId, rol, opcions = {}) {
  const { notes = '', public: esPublic = true, posicio = null, fotoUrl = null } = opcions

  if (!usaSupabase(userId)) {
    const totes = llegirLocal()
    totes[diadaId] = { rol, notes, public: esPublic, posicio, fotoUrl, marcatEl: new Date().toISOString() }
    escriureLocal(totes)
    return totes[diadaId]
  }

  const { error } = await supabase.from('assistencia').upsert({
    user_id: userId,
    diada_id: diadaId,
    rol,
    notes,
    public: esPublic,
    posicio,
    foto_url: fotoUrl,
  })
  if (error) throw error
  return { rol, notes, public: esPublic, posicio, fotoUrl, marcatEl: new Date().toISOString() }
}

export async function removeAssistencia(userId, diadaId) {
  if (!usaSupabase(userId)) {
    const totes = llegirLocal()
    delete totes[diadaId]
    escriureLocal(totes)
    return
  }
  const { error } = await supabase.from('assistencia').delete().eq('user_id', userId).eq('diada_id', diadaId)
  if (error) throw error
}

// Retorna totes les files visibles per a aquesta diada: la pròpia (sigui
// pública o no) + les dels amics accepts que l'hagin marcada com a
// pública. Supabase ja fa aquest filtratge sol gràcies a les polítiques
// de seguretat (RLS) — aquí només cal demanar, no cal filtrar a mà.
export async function getAssistenciesDiada(userId, diadaId) {
  if (!usaSupabase(userId)) {
    const totes = llegirLocal()
    return totes[diadaId] ? [{ user_id: userId, diada_id: diadaId, ...totes[diadaId] }] : []
  }
  const { data, error } = await supabase.from('assistencia').select('*').eq('diada_id', diadaId)
  if (error) throw error
  return data.map((f) => ({ user_id: f.user_id, diada_id: f.diada_id, ...desDeFila(f) }))
}
