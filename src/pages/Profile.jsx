import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import RoleTag from '../components/RoleTag'
import MemberChip from '../components/MemberChip'
import MapaCatalunya from '../components/MapaCatalunya'
import ColliesPicker from '../components/ColliesPicker'
import { llistarDiades } from '../lib/diades'
import { getAssistencies } from '../lib/store'
import { desarPerfil } from '../lib/profile'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { carregant, autenticat, userId, perfil, refrescaPerfil, tancarSessio } = useAuth()
  const [diades, setDiades] = useState([])
  const [assistencies, setAssistencies] = useState({})
  const [editant, setEditant] = useState(false)
  const [nomEdit, setNomEdit] = useState('')
  const [cognomEdit, setCognomEdit] = useState('')
  const [usuariEdit, setUsuariEdit] = useState('')
  const [membreEdit, setMembreEdit] = useState([])
  const [seguidesEdit, setSeguidesEdit] = useState([])
  const [desant, setDesant] = useState(false)
  const [errorEdicio, setErrorEdicio] = useState('')

  useEffect(() => {
    llistarDiades().then(setDiades)
  }, [])

  useEffect(() => {
    if (!userId) return
    getAssistencies(userId).then(setAssistencies)
  }, [userId])

  useEffect(() => {
    if (perfil) {
      setNomEdit(perfil.nom || '')
      setCognomEdit(perfil.cognom || '')
      setUsuariEdit(perfil.usuari || '')
      setMembreEdit(perfil.collesMembre || [])
      setSeguidesEdit(perfil.collesSeguides || [])
    }
  }, [perfil])

  // Mentre encara no sabem si hi ha sessió, no decidim res (evita un
  // redirect en fals durant la primera càrrega).
  if (carregant) return <div className="screen-page">Carregant…</div>

  // Cal haver "entrat" (de debò amb Supabase, o el pas senzill del mode
  // de mentida) abans de veure el perfil, perquè és on es demana nom+colla.
  if (!autenticat) return <Navigate to="/login" replace />

  const entrades = diades
    .filter((d) => assistencies[d.id])
    .map((d) => ({ ...d, assistencia: assistencies[d.id] }))
    .sort((a, b) => new Date(b.data) - new Date(a.data))

  const collesVistes = new Set(entrades.flatMap((e) => e.colles)).size
  const recompte = { pinya: 0, veure: 0, casa: 0 }
  entrades.forEach((e) => recompte[e.assistencia.rol]++)
  const total = entrades.length || 1

  const poblacionsMapa = Object.values(
    entrades.reduce((acc, e) => {
      const existent = acc[e.poblacio] || { nom: e.poblacio, pinya: false, total: 0 }
      existent.total += 1
      if (e.assistencia.rol === 'pinya') existent.pinya = true
      acc[e.poblacio] = existent
      return acc
    }, {})
  )

  async function desarEdicio(e) {
    e.preventDefault()
    setDesant(true)
    setErrorEdicio('')
    try {
      await desarPerfil(userId, {
        nom: nomEdit,
        cognom: cognomEdit,
        usuari: usuariEdit,
        collesMembre: membreEdit,
        collesSeguides: seguidesEdit,
      })
      await refrescaPerfil()
      setEditant(false)
    } catch (err) {
      setErrorEdicio(err.message || 'No s\'ha pogut desar.')
    } finally {
      setDesant(false)
    }
  }

  if (!perfil) return <div className="screen-page">Carregant el teu perfil…</div>

  return (
    <div className="screen-page">
      <h1 className="page-title">El teu perfil</h1>
      <div className="profile-head">
        <div className="avatar">{perfil.inicials}</div>
        <div>
          <div className="nom">
            {perfil.nom} {perfil.cognom}
          </div>
          {perfil.usuari && <div className="since">@{perfil.usuari}</div>}
          <div className="since">Al diari des del {perfil.desDe}</div>
        </div>
      </div>

      {!editant ? (
        <div className="profile-head" style={{ alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {perfil.collesMembre?.length > 0 ? (
            perfil.collesMembre.map((c) => <MemberChip key={c}>Membre de {c}</MemberChip>)
          ) : (
            <span className="dev-note" style={{ margin: 0 }}>Encara no has dit de quina colla ets.</span>
          )}
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditant(true)}>
            Edita
          </button>
        </div>
      ) : (
        <form onSubmit={desarEdicio} className="login-form">
          <div className="field-row">
            <div className="field">
              <label htmlFor="nom-edit">Nom</label>
              <input id="nom-edit" type="text" value={nomEdit} onChange={(e) => setNomEdit(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="cognom-edit">Cognoms</label>
              <input id="cognom-edit" type="text" value={cognomEdit} onChange={(e) => setCognomEdit(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="usuari-edit">Nom d'usuari</label>
            <input id="usuari-edit" type="text" value={usuariEdit} onChange={(e) => setUsuariEdit(e.target.value)} required />
          </div>
          <div className="field">
            <label>De quina colla ets membre?</label>
            <ColliesPicker value={membreEdit} onChange={setMembreEdit} placeholder="Cerca la teva colla…" />
          </div>
          <div className="field">
            <label>Quines colles segueixes a l'agenda?</label>
            <ColliesPicker value={seguidesEdit} onChange={setSeguidesEdit} placeholder="Cerca una colla a seguir…" />
          </div>
          {errorEdicio && <p className="error-msg">{errorEdicio}</p>}
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="submit" className="btn btn-primary" disabled={desant}>
              {desant ? 'Desant…' : 'Desar'}
            </button>
            <button type="button" className="btn btn-outline" onClick={() => setEditant(false)}>
              Cancel·la
            </button>
          </div>
        </form>
      )}

      <div className="metrics">
        <div className="metric">
          <div className="v">{entrades.length}</div>
          <div className="l">diades vistes</div>
        </div>
        <div className="metric">
          <div className="v">{collesVistes}</div>
          <div className="l">colles vistes</div>
        </div>
        <div className="metric">
          <div className="v">{recompte.pinya}</div>
          <div className="l">fent pinya</div>
        </div>
      </div>
      <div className="role-breakdown">
        <div className="heads">
          <span>
            Pinya · <b>{recompte.pinya}</b>
          </span>
          <span>
            A veure · <b>{recompte.veure}</b>
          </span>
          <span>
            Des de casa · <b>{recompte.casa}</b>
          </span>
        </div>
        <div className="role-bar">
          <div className="pinya" style={{ width: `${(recompte.pinya / total) * 100}%` }} />
          <div className="veure" style={{ width: `${(recompte.veure / total) * 100}%` }} />
          <div className="casa" style={{ width: `${(recompte.casa / total) * 100}%` }} />
        </div>
      </div>

      <div className="section-title">El teu mapa</div>
      <div className="catalunya-map-wrap">
        <MapaCatalunya poblacions={poblacionsMapa} />
        <div className="mapa-legend">
          <span><span className="dot pinya" /> Hi vas fer pinya</span>
          <span><span className="dot vist" /> Vist</span>
        </div>
      </div>

      <div className="section-title">El meu diari</div>
      <div className="diary-list">
        {entrades.length === 0 && <p className="empty-msg">Encara no has marcat cap diada. Ves a l'agenda i comença!</p>}
        {entrades.map((e) => (
          <Link key={e.id} to={`/diada/${e.id}`} className="diary-item">
            <div className="txt">
              <div className="n">{e.nom}</div>
              <div className="c">{e.colles[0]}</div>
            </div>
            <RoleTag rol={e.assistencia.rol} />
            <div className="when">
              {new Date(e.data).toLocaleDateString('ca-ES', { day: '2-digit', month: 'short' })}
            </div>
          </Link>
        ))}
      </div>

      {autenticat && (
        <button type="button" className="btn btn-outline" style={{ marginTop: '24px' }} onClick={tancarSessio}>
          Tanca la sessió
        </button>
      )}
    </div>
  )
}
