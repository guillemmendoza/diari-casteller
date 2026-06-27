import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import MemberChip from '../components/MemberChip'
import { useAuth } from '../context/AuthContext'
import { cercarUsuaris, enviarSollicitud, acceptarSollicitud, eliminarAmistat, llistarAmistats } from '../lib/amistats'

export default function Friends() {
  const { userId, autenticat, carregant, supabaseEnabled } = useAuth()
  const [cerca, setCerca] = useState('')
  const [resultats, setResultats] = useState([])
  const [cercant, setCercant] = useState(false)
  const [dades, setDades] = useState({ amics: [], rebudes: [], enviades: [] })
  const [enviantA, setEnviantA] = useState(null)

  async function refresca() {
    const d = await llistarAmistats(userId)
    setDades(d)
  }

  useEffect(() => {
    if (userId) refresca()
  }, [userId])

  async function cercarAra(e) {
    e.preventDefault()
    if (!cerca.trim()) return
    setCercant(true)
    try {
      const r = await cercarUsuaris(userId, cerca)
      setResultats(r)
    } finally {
      setCercant(false)
    }
  }

  async function enviar(altreId) {
    setEnviantA(altreId)
    try {
      await enviarSollicitud(userId, altreId)
      setResultats((prev) => prev.filter((p) => p.id !== altreId))
      await refresca()
    } finally {
      setEnviantA(null)
    }
  }

  async function acceptar(altreId) {
    await acceptarSollicitud(userId, altreId)
    await refresca()
  }

  async function rebutjar(altreId) {
    await eliminarAmistat(userId, altreId)
    await refresca()
  }

  if (carregant) return <div className="screen-page">Carregant…</div>
  if (!autenticat) return <Navigate to="/login" replace />

  if (!supabaseEnabled) {
    return (
      <div className="screen-page">
        <h1 className="page-title">Amics</h1>
        <p className="dev-note">
          Aquesta secció necessita Supabase connectat (mode de mentida no té comptes reals, així que no hi pot haver
          amics). Consulta el README per connectar-lo.
        </p>
      </div>
    )
  }

  const idsJaRelacionats = new Set([
    ...dades.amics.map((a) => a.id),
    ...dades.rebudes.map((a) => a.id),
    ...dades.enviades.map((a) => a.id),
  ])

  return (
    <div className="screen-page">
      <h1 className="page-title">Amics</h1>

      <form onSubmit={cercarAra} className="search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input type="text" placeholder="Cerca pel nom" value={cerca} onChange={(e) => setCerca(e.target.value)} />
      </form>

      {cercant && <p className="dev-note">Cercant…</p>}

      {resultats.length > 0 && (
        <div className="friends-section">
          <div className="section-title">Resultats</div>
          {resultats.map((u) => (
            <div key={u.id} className="friend-row">
              <div className="friend-info">
                <div className="friend-nom">{u.nom} {u.cognom}{u.usuari && <span className="friend-usuari"> · @{u.usuari}</span>}</div>
                {u.colles_membre?.length > 0 && <MemberChip>{u.colles_membre.join(', ')}</MemberChip>}
              </div>
              {idsJaRelacionats.has(u.id) ? (
                <span className="dev-note" style={{ margin: 0 }}>
                  Ja hi tens relació
                </span>
              ) : (
                <button type="button" className="btn btn-outline" disabled={enviantA === u.id} onClick={() => enviar(u.id)}>
                  {enviantA === u.id ? 'Enviant…' : 'Afegir'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {dades.rebudes.length > 0 && (
        <div className="friends-section">
          <div className="section-title">Sol·licituds rebudes</div>
          {dades.rebudes.map((u) => (
            <div key={u.id} className="friend-row">
              <div className="friend-info">
                <div className="friend-nom">{u.nom} {u.cognom}{u.usuari && <span className="friend-usuari"> · @{u.usuari}</span>}</div>
                {u.colles_membre?.length > 0 && <MemberChip>{u.colles_membre.join(', ')}</MemberChip>}
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="btn btn-primary" onClick={() => acceptar(u.id)}>
                  Acceptar
                </button>
                <button type="button" className="btn btn-outline" onClick={() => rebutjar(u.id)}>
                  Ignora
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {dades.enviades.length > 0 && (
        <div className="friends-section">
          <div className="section-title">Sol·licituds enviades</div>
          {dades.enviades.map((u) => (
            <div key={u.id} className="friend-row">
              <div className="friend-info">
                <div className="friend-nom">{u.nom} {u.cognom}{u.usuari && <span className="friend-usuari"> · @{u.usuari}</span>}</div>
                {u.colles_membre?.length > 0 && <MemberChip>{u.colles_membre.join(', ')}</MemberChip>}
              </div>
              <span className="dev-note" style={{ margin: 0 }}>
                Pendent
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="friends-section">
        <div className="section-title">Els teus amics{dades.amics.length > 0 ? ` (${dades.amics.length})` : ''}</div>
        {dades.amics.length === 0 && <p className="empty-msg">Encara no tens cap amic afegit. Cerca'n algun aquí dalt!</p>}
        {dades.amics.map((u) => (
          <div key={u.id} className="friend-row">
            <div className="friend-info">
              <div className="friend-nom">{u.nom} {u.cognom}{u.usuari && <span className="friend-usuari"> · @{u.usuari}</span>}</div>
              {u.colles_membre?.length > 0 && <MemberChip>{u.colles_membre.join(', ')}</MemberChip>}
            </div>
            <button type="button" className="btn btn-outline" onClick={() => rebutjar(u.id)}>
              Treure
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
