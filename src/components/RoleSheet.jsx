import { useState } from 'react'
import MemberChip from './MemberChip'
import { useAuth } from '../context/AuthContext'
import { pujarFotoAssistencia } from '../lib/fotos'

const OPCIONS = [
  {
    rol: 'pinya',
    titol: 'Vaig fer pinya',
    subtitol: "Hi vaig participar com a casteller/a",
    icona: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="7" cy="9" r="2.4" /><circle cx="17" cy="9" r="2.4" /><circle cx="12" cy="7" r="2.6" />
        <path d="M3 18c0-2.8 1.8-4.5 4-4.5s4 1.7 4 4.5M13 18c0-2.8 1.8-4.5 4-4.5s4 1.7 4 4.5" />
      </svg>
    ),
  },
  {
    rol: 'veure',
    titol: 'Hi vaig anar a veure',
    subtitol: 'Hi vaig assistir com a públic',
    icona: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="2.6" />
      </svg>
    ),
  },
  {
    rol: 'casa',
    titol: 'Vist des de casa',
    subtitol: 'Per streaming, TV o xarxes',
    icona: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="5" width="18" height="13" rx="2" /><path d="M9 21h6M12 18v3" />
      </svg>
    ),
  },
]

const SUGGERIMENTS_POSICIO = [
  'Baix', 'Segon', 'Terç', 'Quart', 'Cinquè', 'Acotxador', 'Dosos', 'Enxaneta', 'Crossa', 'Pinya',
]

export default function RoleSheet({ diada, collesMembre = [], valorInicial, onDesar, onTancar }) {
  const { userId, supabaseEnabled } = useAuth()
  const collaQueHiParticipa = collesMembre.find((c) => diada.colles.includes(c))
  const [rol, setRol] = useState(valorInicial?.rol || (collaQueHiParticipa ? 'pinya' : 'veure'))
  const [esPublic, setEsPublic] = useState(valorInicial?.public !== false)
  const [posicio, setPosicio] = useState(valorInicial?.posicio || '')
  const [fotoFitxer, setFotoFitxer] = useState(null)
  const [fotoPreview, setFotoPreview] = useState(valorInicial?.fotoUrl || null)
  const [desant, setDesant] = useState(false)
  const [errorFoto, setErrorFoto] = useState('')

  function triarFoto(e) {
    const fitxer = e.target.files?.[0]
    if (!fitxer) return
    setFotoFitxer(fitxer)
    setFotoPreview(URL.createObjectURL(fitxer))
    setErrorFoto('')
  }

  async function desar() {
    setDesant(true)
    setErrorFoto('')
    try {
      let fotoUrl = valorInicial?.fotoUrl || null
      if (fotoFitxer) {
        fotoUrl = await pujarFotoAssistencia(userId, diada.id, fotoFitxer)
      }
      await onDesar(rol, {
        public: esPublic,
        posicio: rol === 'pinya' ? posicio.trim() || null : null,
        fotoUrl,
      })
    } catch (err) {
      setErrorFoto(err.message || 'No s\'ha pogut desar la foto.')
    } finally {
      setDesant(false)
    }
  }

  return (
    <div className="sheet-overlay" onClick={onTancar}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <h2>{diada.nom}</h2>
        <div className="place">
          {new Date(diada.data).toLocaleDateString('ca-ES', { day: '2-digit', month: 'short' })} · {diada.poblacio}
        </div>
        {collaQueHiParticipa && <MemberChip>Hi participa {collaQueHiParticipa}</MemberChip>}
        {OPCIONS.map((op) => (
          <button
            key={op.rol}
            type="button"
            className={`role-option ${op.rol === 'casa' ? 'casa' : ''} ${rol === op.rol ? 'selected' : ''}`}
            onClick={() => setRol(op.rol)}
          >
            <span className="ric">{op.icona}</span>
            <span className="rtxt">
              <span className="t">{op.titol}</span>
              <span className="s">{op.subtitol}</span>
            </span>
            <span className="radio" />
          </button>
        ))}

        {rol === 'pinya' && (
          <div className="posicio-field">
            <label htmlFor="posicio">On exactament? (opcional)</label>
            <input
              id="posicio"
              type="text"
              placeholder="p. ex. Segon de la torre, Acotxador, Crossa…"
              value={posicio}
              onChange={(e) => setPosicio(e.target.value)}
              list="suggeriments-posicio"
            />
            <datalist id="suggeriments-posicio">
              {SUGGERIMENTS_POSICIO.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>
        )}

        {supabaseEnabled ? (
          <div className="foto-field">
            <label htmlFor="foto" className="foto-label">
              {fotoPreview ? (
                <img src={fotoPreview} alt="" className="foto-preview" />
              ) : (
                <span className="foto-placeholder">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <circle cx="12" cy="12" r="3.5" />
                    <path d="M8 5l1.2-2h5.6L16 5" />
                  </svg>
                  Afegeix una foto
                </span>
              )}
            </label>
            <input id="foto" type="file" accept="image/*" onChange={triarFoto} hidden />
            {errorFoto && <p className="error-msg">{errorFoto}</p>}
          </div>
        ) : (
          <p className="dev-note">Mode de mentida: cal Supabase connectat per poder pujar fotos.</p>
        )}

        <button type="button" className="privacy-toggle" onClick={() => setEsPublic((v) => !v)}>
          <span className="rtxt">
            <span className="t">Visible pels amics</span>
            <span className="s">{esPublic ? 'Els teus amics veuran que hi vas anar' : 'Només tu ho veuràs'}</span>
          </span>
          <span className={`switch ${esPublic ? 'on' : ''}`}>
            <span className="switch-knob" />
          </span>
        </button>
        <button type="button" className="btn btn-primary" onClick={desar} disabled={desant}>
          {desant ? 'Desant…' : 'Desar'}
        </button>
      </div>
    </div>
  )
}
