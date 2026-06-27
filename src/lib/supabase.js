import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// Si no hi ha claus configurades, l'app funciona igualment en mode de
// mentida (dades d'exemple + localStorage). Gratuït i sense cap compte.
export const supabaseEnabled = Boolean(url && key)
export const supabase = supabaseEnabled ? createClient(url, key) : null
