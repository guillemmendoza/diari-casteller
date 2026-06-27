import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import CastellMark from '../components/CastellMark'
import ColliesPicker from '../components/ColliesPicker'
import { registrar, iniciarSessio } from '../lib/auth'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { refrescaPerfil, supabaseEnabled } = useAuth()

  const [mode, setMode] = useState('entrar') // 'entrar' | 'registrar'
  const [nom, setNom] = useState('')
  const [cognom, setCognom] = useState('')
  const [usuari, setUsuari] = useState('')
  const [collesMembre, setCollesMembre] = useState([])
  const [collesSeguides, setCollesSeguides] = useState([])
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [carregant, setCarregant] = useState(false)

  function afegirMembre(noves) {
    setCollesMembre(noves)
    // Seguir automàticament les colles de les que ets membre, però sense
    // treure'n d'altres que ja haguessis triat seguir.
    setCollesSeguides((prev) => [...new Set([...prev, ...noves])])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setInfo('')
    setCarregant(true)
    try {
      if (mode === 'registrar') {
        if (!/^[a-z0-9_.]{3,20}$/i.test(usuari.trim())) {
          setError('El nom d\'usuari ha de tenir 3-20 caràcters: lletres, números, "_" o ".".')
          setCarregant(false)
          return
        }
        const resultat = await registrar({ email, password, nom, cognom, usuari, collesMembre, collesSeguides })
        if (supabaseEnabled && !resultat?.session) {
          // Si la confirmació per correu està activada a Supabase, encara
          // no hi ha sessió fins que la persona confirmi el correu.
          setInfo('Compte creat! Revisa el teu correu per confirmar-lo i després torna aquí a iniciar sessió.')
          setCarregant(false)
          return
        }
      } else {
        await iniciarSessio({ email, password })
      }
      await refrescaPerfil()
      navigate('/perfil')
    } catch (err) {
      setError(traduirError(err.message))
    } finally {
      setCarregant(false)
    }
  }

  return (
    <div className="screen-page login-page">
      <CastellMark size="sm" />
      <h1>{mode === 'registrar' ? 'Crea el teu compte' : 'Benvingut de nou'}</h1>
      <p className="sub">
        {mode === 'registrar'
          ? 'Tria un nom, de quina colla ets membre i quines colles vols seguir.'
          : 'Inicia sessió per continuar el teu diari.'}
      </p>
      {!supabaseEnabled && (
        <p className="dev-note">Mode de mentida: cap clau de Supabase configurada, es guardarà tot només en aquest mòbil.</p>
      )}

      <form onSubmit={handleSubmit} className="login-form">
        {mode === 'registrar' && (
          <>
            <div className="field-row">
              <div className="field">
                <label htmlFor="nom">Nom</label>
                <input id="nom" type="text" placeholder="El teu nom" value={nom} onChange={(e) => setNom(e.target.value)} required />
              </div>
              <div className="field">
                <label htmlFor="cognom">Cognoms</label>
                <input id="cognom" type="text" placeholder="Els teus cognoms" value={cognom} onChange={(e) => setCognom(e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="usuari">Nom d'usuari</label>
              <input
                id="usuari"
                type="text"
                placeholder="p. ex. martaroig"
                value={usuari}
                onChange={(e) => setUsuari(e.target.value)}
                required
              />
              <p className="sub" style={{ margin: '4px 0 0' }}>
                És com et trobaran els amics. Únic, sense espais.
              </p>
            </div>

            <div className="field">
              <label>De quina colla ets membre? (pots triar-ne més d'una, o cap)</label>
              <ColliesPicker value={collesMembre} onChange={afegirMembre} placeholder="Cerca la teva colla…" />
            </div>

            <div className="field">
              <label>Quines colles vols seguir a l'agenda?</label>
              <p className="sub" style={{ margin: '0 0 8px' }}>
                Com seguir equips en una app esportiva: a l'agenda et sortiran primer les diades d'aquestes colles.
                Sempre podràs cercar-ne d'altres igualment.
              </p>
              <ColliesPicker value={collesSeguides} onChange={setCollesSeguides} placeholder="Cerca una colla a seguir…" />
            </div>
          </>
        )}
        <div className="field">
          <label htmlFor="email">Correu electrònic</label>
          <input
            id="email"
            type="email"
            placeholder="tu@exemple.cat"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Contrasenya</label>
          <input
            id="password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
          />
        </div>
        {error && <p className="error-msg">{error}</p>}
        {info && <p className="dev-note">{info}</p>}
        <button type="submit" className="btn btn-primary" disabled={carregant}>
          {carregant ? 'Un moment…' : mode === 'registrar' ? 'Crear compte' : 'Inicia sessió'}
        </button>
      </form>

      <p className="login-foot">
        {mode === 'registrar' ? (
          <>
            Ja tens compte?{' '}
            <Link to="#" onClick={(e) => { e.preventDefault(); setMode('entrar'); setError(''); setInfo('') }}>
              Inicia sessió
            </Link>
          </>
        ) : (
          <>
            Encara no tens compte?{' '}
            <Link to="#" onClick={(e) => { e.preventDefault(); setMode('registrar'); setError(''); setInfo('') }}>
              Crea'n un
            </Link>
          </>
        )}
      </p>
    </div>
  )
}

function traduirError(missatge = '') {
  if (missatge.includes('already registered') || missatge.includes('already exists')) {
    return 'Ja hi ha un compte amb aquest correu. Prova d\'iniciar sessió.'
  }
  if (missatge.includes('Invalid login credentials')) {
    return 'Correu o contrasenya incorrectes.'
  }
  if (missatge.includes('Password should be')) {
    return 'La contrasenya ha de tenir com a mínim 6 caràcters.'
  }
  return missatge || 'Hi ha hagut un error. Torna-ho a provar.'
}
