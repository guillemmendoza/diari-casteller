import { useEffect, useMemo, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import DiadaCard from '../components/DiadaCard'
import RoleSheet from '../components/RoleSheet'
import { llistarDiades } from '../lib/diades'
import { getAssistencies, setAssistencia } from '../lib/store'
import { useAuth } from '../context/AuthContext'

const FILTRE_BUIT = { poblacio: '', colla: '', mes: '' }
const MESOS = [
  'Gener', 'Febrer', 'Març', 'Abril', 'Maig', 'Juny',
  'Juliol', 'Agost', 'Setembre', 'Octubre', 'Novembre', 'Desembre',
]

export default function Agenda() {
  const navigate = useNavigate()
  const { userId, perfil, autenticat } = useAuth()
  const [diades, setDiades] = useState([])
  const [cerca, setCerca] = useState('')
  const [anyActiu, setAnyActiu] = useState(new Date().getFullYear())
  const [mode, setMode] = useState('seguides') // 'seguides' | 'totes'
  const [nomesAquestaSetmana, setNomesAquestaSetmana] = useState(false)
  const [filtresOberts, setFiltresOberts] = useState(false)
  const [filtresExtra, setFiltresExtra] = useState(FILTRE_BUIT)
  const [assistencies, setAssistenciesState] = useState({})
  const [diadaPerMarcar, setDiadaPerMarcar] = useState(null)

  useEffect(() => {
    llistarDiades().then(setDiades)
  }, [])

  useEffect(() => {
    if (!userId) {
      setAssistenciesState({})
      return
    }
    getAssistencies(userId).then(setAssistenciesState)
  }, [userId])

  const collesSeguides = useMemo(() => perfil?.collesSeguides || [], [perfil])
  const teSeguides = collesSeguides.length > 0

  useEffect(() => {
    if (!teSeguides) setMode('totes')
  }, [teSeguides])

  const anysDisponibles = useMemo(() => {
    const anys = new Set(diades.map((d) => Number(d.data.slice(0, 4))))
    anys.add(new Date().getFullYear())
    return [...anys].sort((a, b) => a - b)
  }, [diades])

  const diadesDeLAny = useMemo(
    () => diades.filter((d) => Number(d.data.slice(0, 4)) === anyActiu),
    [diades, anyActiu]
  )

  const poblacionsDisponibles = useMemo(
    () => [...new Set(diadesDeLAny.map((d) => d.poblacio))].sort((a, b) => a.localeCompare(b, 'ca')),
    [diadesDeLAny]
  )
  const collesDisponibles = useMemo(
    () => [...new Set(diadesDeLAny.flatMap((d) => d.colles))].sort((a, b) => a.localeCompare(b, 'ca')),
    [diadesDeLAny]
  )
  const numFiltresExtraActius = Object.values(filtresExtra).filter(Boolean).length

  const diadesFiltrades = useMemo(() => {
    let llista = diadesDeLAny

    if (mode === 'seguides' && teSeguides && !filtresExtra.colla) {
      llista = llista.filter((d) => d.colles.some((c) => collesSeguides.includes(c)))
    }
    if (nomesAquestaSetmana) {
      const ara = new Date()
      const enSetDies = new Date(ara.getTime() + 7 * 24 * 60 * 60 * 1000)
      llista = llista.filter((d) => {
        const data = new Date(d.data)
        return data >= ara && data <= enSetDies
      })
    }
    if (filtresExtra.poblacio) llista = llista.filter((d) => d.poblacio === filtresExtra.poblacio)
    if (filtresExtra.colla) llista = llista.filter((d) => d.colles.includes(filtresExtra.colla))
    if (filtresExtra.mes) llista = llista.filter((d) => d.data.slice(5, 7) === filtresExtra.mes)
    if (cerca.trim()) {
      const q = cerca.toLowerCase()
      llista = llista.filter(
        (d) =>
          d.nom.toLowerCase().includes(q) ||
          d.poblacio.toLowerCase().includes(q) ||
          d.colles.some((c) => c.toLowerCase().includes(q))
      )
    }
    return llista
  }, [diadesDeLAny, mode, teSeguides, collesSeguides, nomesAquestaSetmana, filtresExtra, cerca])

  function obrirMarcador(diada) {
    if (!autenticat) {
      navigate('/login')
      return
    }
    setDiadaPerMarcar(diada)
  }

  async function desarRol(diada, rol, opcions) {
    await setAssistencia(userId, diada.id, rol, opcions)
    const totes = await getAssistencies(userId)
    setAssistenciesState(totes)
    setDiadaPerMarcar(null)
  }

  return (
    <div className="screen-page">
      <div className="agenda-head">
        <h1 className="page-title">Agenda</h1>
        <Link to={autenticat ? '/agenda/nova' : '/login'} className="btn btn-outline btn-sm">
          + Afegir diada
        </Link>
      </div>

      <div className="any-stepper">
        <button type="button" onClick={() => setAnyActiu((a) => a - 1)} aria-label="Any anterior">
          ‹
        </button>
        <select value={anyActiu} onChange={(e) => setAnyActiu(Number(e.target.value))}>
          {anysDisponibles.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => setAnyActiu((a) => a + 1)} aria-label="Any següent">
          ›
        </button>
      </div>

      {teSeguides && (
        <div className="chips">
          <button type="button" className={`chip ${mode === 'seguides' ? 'active' : ''}`} onClick={() => setMode('seguides')}>
            Les meves colles
          </button>
          <button type="button" className={`chip ${mode === 'totes' ? 'active' : ''}`} onClick={() => setMode('totes')}>
            Totes les colles
          </button>
        </div>
      )}

      <div className="search">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          type="text"
          placeholder="Cerca una diada, colla o població"
          value={cerca}
          onChange={(e) => setCerca(e.target.value)}
        />
      </div>

      <div className="chips">
        <button
          type="button"
          className={`chip ${nomesAquestaSetmana ? 'active' : ''}`}
          onClick={() => setNomesAquestaSetmana((v) => !v)}
        >
          Aquest cap de setmana
        </button>
        <button
          type="button"
          className={`chip chip-filtres ${numFiltresExtraActius ? 'active' : ''}`}
          onClick={() => setFiltresOberts((v) => !v)}
        >
          Filtres{numFiltresExtraActius ? ` (${numFiltresExtraActius})` : ''}
        </button>
      </div>

      {filtresOberts && (
        <div className="filtres-panel">
          <div className="field">
            <label htmlFor="f-poblacio">Municipi</label>
            <select
              id="f-poblacio"
              value={filtresExtra.poblacio}
              onChange={(e) => setFiltresExtra((f) => ({ ...f, poblacio: e.target.value }))}
            >
              <option value="">Tots els municipis</option>
              {poblacionsDisponibles.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="f-colla">Colla concreta</label>
            <select
              id="f-colla"
              value={filtresExtra.colla}
              onChange={(e) => setFiltresExtra((f) => ({ ...f, colla: e.target.value }))}
            >
              <option value="">{mode === 'seguides' && teSeguides ? 'Les que segueixo' : 'Totes les colles'}</option>
              {collesDisponibles.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {mode === 'seguides' && filtresExtra.colla && (
              <p className="dev-note">Cercant una colla concreta surt encara que no la segueixis.</p>
            )}
          </div>
          <div className="field">
            <label htmlFor="f-mes">Mes</label>
            <select
              id="f-mes"
              value={filtresExtra.mes}
              onChange={(e) => setFiltresExtra((f) => ({ ...f, mes: e.target.value }))}
            >
              <option value="">Tot l'any {anyActiu}</option>
              {MESOS.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, '0')}>
                  {m}
                </option>
              ))}
            </select>
          </div>
          {numFiltresExtraActius > 0 && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setFiltresExtra(FILTRE_BUIT)}>
              Esborra filtres
            </button>
          )}
        </div>
      )}

      <div className="list">
        <p className="results-count">
          {diadesFiltrades.length} diada{diadesFiltrades.length === 1 ? '' : 's'} el {anyActiu}
        </p>
        {diadesFiltrades.length === 0 && (
          <p className="empty-msg">
            No s'ha trobat cap diada amb aquests filtres.
            {mode === 'seguides' && ' Prova "Totes les colles" o canvia d\'any.'}
          </p>
        )}
        {diadesFiltrades.map((diada) => (
          <DiadaCard
            key={diada.id}
            diada={diada}
            assistencia={assistencies[diada.id]}
            onMarcarRapid={obrirMarcador}
          />
        ))}
      </div>
      {diadaPerMarcar && (
        <RoleSheet
          diada={diadaPerMarcar}
          collesMembre={perfil?.collesMembre}
          valorInicial={assistencies[diadaPerMarcar.id]}
          onDesar={(rol, opcions) => desarRol(diadaPerMarcar, rol, opcions)}
          onTancar={() => setDiadaPerMarcar(null)}
        />
      )}
    </div>
  )
}
