import { supabase, supabaseEnabled } from './supabase'
import { mockDiades } from '../data/mockDiades'
import { diadesReals } from '../data/diadesReals'

// Únic punt d'accés a les diades. Si en el futur hi ha permís de la CCCC i
// Supabase configurat, només cal omplir la branca `if (supabaseEnabled)`
// amb una consulta real — la resta de l'app no s'ha de tocar.
//
// En mode de mentida es combinen tres fonts: les diades 100% inventades
// (mockDiades), les diades REALS trobades a premsa/fonts cíviques sense
// resultats (diadesReals — veure aquell fitxer per detalls i fonts), i les
// que l'usuari hagi afegit ell mateix en aquest mòbil.

const KEY_LOCALS = 'diari_casteller_diades_afegides'

function llegirLocals() {
  try {
    return JSON.parse(localStorage.getItem(KEY_LOCALS)) || []
  } catch {
    return []
  }
}
function escriureLocals(llista) {
  localStorage.setItem(KEY_LOCALS, JSON.stringify(llista))
}

export async function llistarDiades() {
  if (supabaseEnabled) {
    const { data, error } = await supabase.from('diada').select('*')
    if (error) throw error
    return data
  }
  // Mode de mentida: les diades de mentida + les que l'usuari hagi afegit
  // ell mateix en aquest mateix mòbil (no es comparteixen amb ningú més).
  return [...mockDiades, ...diadesReals, ...llegirLocals()]
}

export async function obtenirDiada(id) {
  if (supabaseEnabled) {
    const { data, error } = await supabase.from('diada').select('*').eq('id', id).single()
    if (error) throw error
    return data
  }
  return [...mockDiades, ...diadesReals, ...llegirLocals()].find((d) => d.id === id) || null
}

const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[àáä]/g, 'a').replace(/[èéë]/g, 'e').replace(/[ìíï]/g, 'i')
    .replace(/[òóö]/g, 'o').replace(/[ùúü]/g, 'u').replace(/ç/g, 'c').replace(/·/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

// diada: { nom, data, hora, lloc, poblacio, colles: [string], resultats: { colla: [{castell, resultat}] } }
export async function crearDiada(userId, diada) {
  const id = `${slugify(diada.nom)}-${diada.data}-${Math.floor(Math.random() * 10000)}`.slice(0, 80)
  const fila = {
    id,
    nom: diada.nom,
    data: diada.data,
    hora: diada.hora || null,
    lloc: diada.lloc || '',
    poblacio: diada.poblacio,
    colles: diada.colles || [],
    resultats: diada.resultats || {},
  }

  if (!supabaseEnabled || !userId || userId === 'local') {
    const locals = llegirLocals()
    locals.push(fila)
    escriureLocals(locals)
    return fila
  }

  const { data, error } = await supabase
    .from('diada')
    .insert({ ...fila, creat_per: userId, origen: 'comunitat' })
    .select()
    .single()
  if (error) throw error
  return data
}
