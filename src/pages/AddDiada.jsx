import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { crearDiada } from '../lib/diades'
import { totesLesColles } from '../data/collesActives'

const RESULTATS_POSSIBLES = ['descarregat', 'carregat', 'intent desmuntat', 'desmuntat']

export default function AddDiada() {
  const navigate = useNavigate()
  const { userId, autenticat, carregant, supabaseEnabled } = useAuth()

  const [nom, setNom] = useState('')
  const [data, setData] = useState('')
  const [hora, setHora] = useState('')
  const [poblacio, setPoblacio] = useState('')
  const [lloc, setLloc] = useState('')
  const [collaNova, setCollaNova] = useState('')
  const [colles, setColles] = useState([])
  const [resultats, setResultats] = useState({}) // { colla: [{castell, resultat}] }
  const [desant, setDesant] = useState(false)
  const [error, setError] = useState('')

  if (carregant) return <div className="screen-page">Carregant…</div>
  if (!autenticat) return <Navigate to="/login" replace />

  function afegirColla(nomColla) {
    const c = nomColla.trim()
    if (!c || colles.includes(c)) return
    setColles((prev) => [...prev, c])
    setResultats((prev) => ({ ...prev, [c]: [{ castell: '', resultat: 'descarregat' }] }))
    setCollaNova('')
  }

  function treureColla(c) {
    setColles((prev) => prev.filter((x) => x !== c))
    setResultats((prev) => {
      const nou = { ...prev }
      delete nou[c]
      return nou
    })
  }

  function afegirCastell(c) {
    setResultats((prev) => ({ ...prev, [c]: [...prev[c], { castell: '', resultat: 'descarregat' }] }))
  }

  function actualitzarCastell(c, idx, camp, valor) {
    setResultats((prev) => {
      const llista = [...prev[c]]
      llista[idx] = { ...llista[idx], [camp]: valor }
      return { ...prev, [c]: llista }
    })
  }

  function treureCastell(c, idx) {
    setResultats((prev) => ({ ...prev, [c]: prev[c].filter((_, i) => i !== idx) }))
  }

  async function desar(e) {
    e.preventDefault()
    setError('')
    if (!nom.trim() || !data || !poblacio.trim()) {
      setError('El nom, la data i el municipi són obligatoris.')
      return
    }
    setDesant(true)
    try {
      const resultatsNets = {}
      for (const c of colles) {
        resultatsNets[c] = (resultats[c] || []).filter((r) => r.castell.trim())
      }
      const novaDiada = await crearDiada(userId, {
        nom: nom.trim(),
        data,
        hora: hora || null,
        lloc: lloc.trim(),
        poblacio: poblacio.trim(),
        colles,
        resultats: resultatsNets,
      })
      navigate(`/diada/${novaDiada.id}`)
    } catch (err) {
      setError(err.message || 'No s\'ha pogut desar la diada.')
    } finally {
      setDesant(false)
    }
  }

  return (
    <div className="screen-page">
      <h1 className="page-title">Afegir una diada</h1>
      {supabaseEnabled ? (
        <p className="sub">Un cop la desis, serà visible per a tothom a l'agenda — com l'agenda real de la CCCC.</p>
      ) : (
        <p className="dev-note">Mode de mentida: aquesta diada només es guardarà en aquest mòbil.</p>
      )}

      <form onSubmit={desar} className="login-form">
        <div className="field">
          <label htmlFor="nom">Nom de la diada</label>
          <input id="nom" type="text" placeholder="p. ex. Festa Major de…" value={nom} onChange={(e) => setNom(e.target.value)} required />
        </div>
        <div className="field-row">
          <div className="field">
            <label htmlFor="data">Data</label>
            <input id="data" type="date" value={data} onChange={(e) => setData(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="hora">Hora</label>
            <input id="hora" type="time" value={hora} onChange={(e) => setHora(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="poblacio">Municipi</label>
          <input
            id="poblacio"
            type="text"
            placeholder="p. ex. Vilafranca del Penedès"
            value={poblacio}
            onChange={(e) => setPoblacio(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="lloc">Plaça o lloc concret</label>
          <input id="lloc" type="text" placeholder="p. ex. Plaça de la Vila" value={lloc} onChange={(e) => setLloc(e.target.value)} />
        </div>

        <div className="field">
          <label>Colles que hi participen</label>
          <div className="colles-row" style={{ marginBottom: '8px' }}>
            {colles.map((c) => (
              <div key={c} className="colla-pill colla-pill-removable">
                {c}
                <button type="button" onClick={() => treureColla(c)} aria-label={`Treure ${c}`}>
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="afegir-colla-row">
            <input
              type="text"
              placeholder="Nom de la colla"
              value={collaNova}
              onChange={(e) => setCollaNova(e.target.value)}
              list="colles-conegudes"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  afegirColla(collaNova)
                }
              }}
            />
            <datalist id="colles-conegudes">
              {totesLesColles.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => afegirColla(collaNova)}>
              Afegir
            </button>
          </div>
        </div>

        {colles.map((c) => (
          <div key={c} className="resultats-edit-block">
            <div className="colla-n">{c}</div>
            {(resultats[c] || []).map((r, idx) => (
              <div key={idx} className="resultat-edit-row">
                <input
                  type="text"
                  placeholder="Castell (p. ex. 4 de 8)"
                  value={r.castell}
                  onChange={(e) => actualitzarCastell(c, idx, 'castell', e.target.value)}
                />
                <select value={r.resultat} onChange={(e) => actualitzarCastell(c, idx, 'resultat', e.target.value)}>
                  {RESULTATS_POSSIBLES.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => treureCastell(c, idx)}>
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-outline btn-sm" onClick={() => afegirCastell(c)}>
              + Afegir castell
            </button>
          </div>
        ))}

        {error && <p className="error-msg">{error}</p>}
        <button type="submit" className="btn btn-primary" disabled={desant}>
          {desant ? 'Desant…' : 'Desar diada'}
        </button>
        <Link to="/agenda" className="login-foot" style={{ textAlign: 'center' }}>
          Cancel·la
        </Link>
      </form>
    </div>
  )
}
