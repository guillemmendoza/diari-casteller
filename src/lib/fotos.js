import { supabase, supabaseEnabled } from './supabase'

const BUCKET = 'fotos-assistencia'

function extensio(fitxer) {
  const m = /\.(\w+)$/.exec(fitxer.name || '')
  return (m ? m[1] : 'jpg').toLowerCase()
}

// Puja la foto a `<user_id>/<diada_id>.<ext>` (sobreescriu si ja n'hi havia
// una per aquesta diada) i retorna la URL pública per desar-la a
// `assistencia.foto_url`. En mode de mentida no hi ha Storage real, així
// que no es pot pujar res.
export async function pujarFotoAssistencia(userId, diadaId, fitxer) {
  if (!supabaseEnabled || !userId || userId === 'local') {
    throw new Error('Pujar fotos necessita Supabase connectat.')
  }
  const cami = `${userId}/${diadaId}.${extensio(fitxer)}`
  const { error } = await supabase.storage.from(BUCKET).upload(cami, fitxer, {
    upsert: true,
    contentType: fitxer.type || 'image/jpeg',
  })
  if (error) throw error

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(cami)
  return data.publicUrl
}

export async function eliminarFotoAssistencia(userId, diadaId, urlActual) {
  if (!supabaseEnabled || !userId || !urlActual) return
  const cami = urlActual.split(`${BUCKET}/`)[1]
  if (!cami) return
  await supabase.storage.from(BUCKET).remove([cami])
}
