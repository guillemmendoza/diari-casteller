import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import MemberChip from '../components/MemberChip'
import RoleTag from '../components/RoleTag'
import RoleSheet from '../components/RoleSheet'
import { obtenirDiada } from '../lib/diades'
import { getAssistencia, setAssistencia, getAssistenciesDiada } from '../lib/store'
import { obtenirPerfils } from '../lib/profile'
import { useAuth } from '../context/AuthContext'

export default function DiadaDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { userId, perfil, autenticat, supabaseEnabled } = useAuth()
  const [diada, setDiada] = useState(null)
  const [assistencia, setAssist] = useState(null)
  const [amicsHiVan, setAmicsHiVan] = useState([])
  const [obert, setObert] = useState(false)

  useEffect(() => {
    obtenirDiada(id).then(setDiada)
  }, [id])

  useEffect(() => {
    if (!userId) {
      setAssist(null)
      setAmicsHiVan([])
      return
    }
    getAssistencia(userId, id).then(setAssist)
    carregaAmics()
  }, [userId, id])

  async function carregaAmics() {
    if (!supabaseEnabled || !userId) return
    const files = await getAssistenciesDiada(userId, id)
    const filesAmics = files.filter((f) => f.user_id !== userId)
    if (!filesAmics.length) {
      setAmicsHiVan([])
      return
    }
    const perfils = await obtenirPerfils(filesAmics.map((f) => f.user_id))
    setAmicsHiVan(
      filesAmics.map((f) => ({
        nom: [perfils[f.user_id]?.nom, perfils[f.user_id]?.cognom].filter(Boolean).join(' ') || 'Algú',
        rol: f.rol,
        posicio: f.posicio,
        fotoUrl: f.fotoUrl,
      }))
    )
  }

  if (!diada) return <div className="screen-page">Carregant…</div>

  const collaQueHiParticipa = perfil?.collesMembre?.find((c) => diada.colles.includes(c))

  function obrirMarcador() {
    if (!autenticat) {
      navigate('/login')
      return
    }
    setObert(true)
  }

  async function desarRol(rol, opcions) {
    const nova = await setAssistencia(userId, diada.id, rol, opcions)
    setAssist(nova)
    setObert(false)
    carregaAmics()
  }

  return (
    <div className="screen-page">
      <button type="button" className="back-btn" onClick={() => navigate(-1)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        Enrere
      </button>
      <h1 className="detail-nom">{diada.nom}</h1>
      <div className="detail-meta">
        <span className="mono">
          {new Date(diada.data).toLocaleDateString('ca-ES', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>
        <span className="dotsep" />
        <span className="mono">{diada.hora}</span>
        <span className="dotsep" />
        <span>
          {diada.lloc}, {diada.poblacio}
        </span>
      </div>
      {collaQueHiParticipa && <MemberChip>Hi participa {collaQueHiParticipa}</MemberChip>}
      <div className="colles-row">
        {diada.colles.map((c) => (
          <div key={c} className="colla-pill">
            {c}
          </div>
        ))}
      </div>

      {amicsHiVan.length > 0 && (
        <div className="friends-going">
          <div className="detail-section-title">
            <span>Amics que hi van</span>
          </div>
          <div className="friends-going-list">
            {amicsHiVan.map((a, i) => (
              <div key={i} className="friend-going-row">
                {a.fotoUrl && <img src={a.fotoUrl} alt="" className="friend-foto-thumb" />}
                <span className="friend-going-text">
                  {a.nom}
                  {a.posicio && <span className="friend-posicio"> · {a.posicio}</span>}
                </span>
                <RoleTag rol={a.rol} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="detail-section-title">
        <span>Resultats</span>
        {diada.origen === 'cccc' && <span className="muted-link">Font: agenda CCCC</span>}
        {diada.origen === 'premsa' && diada.font && (
          <a href={diada.font} target="_blank" rel="noreferrer" className="muted-link">
            Font: premsa ↗
          </a>
        )}
        {(!diada.origen || diada.origen === 'comunitat') && <span className="muted-link">Afegida per la comunitat</span>}
      </div>
      {Object.keys(diada.resultats || {}).length === 0 ? (
        <p className="empty-msg">
          {diada.origen === 'premsa'
            ? 'Diada real (data, lloc i colles confirmats), però encara no hi ha resultats carregats.'
            : 'Encara no hi ha resultats per a aquesta diada.'}
        </p>
      ) : (
        Object.entries(diada.resultats).map(([colla, resultats]) => (
          <div key={colla} className="result-block">
            <div className="colla-n">{colla}</div>
            {resultats.map((r) => (
              <div key={r.castell} className="result-row">
                <span>{r.castell}</span>
                <span className={`outcome ${r.resultat === 'descarregat' ? 'ok' : r.resultat === 'carregat' ? 'mid' : 'low'}`}>
                  {r.resultat}
                </span>
              </div>
            ))}
          </div>
        ))
      )}
      <div className="detail-footer">
        {assistencia ? (
          <div className="detail-footer-marked">
            {assistencia.fotoUrl && <img src={assistencia.fotoUrl} alt="" className="own-foto-thumb" />}
            <span>
              Hi vas anar: <RoleTag rol={assistencia.rol} />
              {assistencia.posicio && <span className="friend-posicio"> · {assistencia.posicio}</span>}
              {assistencia.public === false && <span className="privat-tag">privat</span>}
            </span>
            <button type="button" className="btn btn-outline" onClick={obrirMarcador}>
              Edita
            </button>
          </div>
        ) : (
          <button type="button" className="btn btn-primary" onClick={obrirMarcador}>
            Marca la teva assistència
          </button>
        )}
      </div>
      {!supabaseEnabled && (
        <p className="dev-note">
          Mode de mentida: la secció d'amics necessita Supabase connectat. <Link to="/amics">Més informació</Link>
        </p>
      )}
      {obert && (
        <RoleSheet
          diada={diada}
          collesMembre={perfil?.collesMembre}
          valorInicial={assistencia}
          onDesar={desarRol}
          onTancar={() => setObert(false)}
        />
      )}
    </div>
  )
}
