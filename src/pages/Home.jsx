import { Link } from 'react-router-dom'
import CastellMark from '../components/CastellMark'

export default function Home() {
  return (
    <div className="screen-page hero-page">
      <div className="hero">
        <CastellMark size="lg" />
        <h1>
          El teu diari
          <br />
          casteller
        </h1>
        <p>Marca les diades on hi vas ser i construeix la teva memòria casteller, diada a diada.</p>
        <div className="actions">
          <Link to="/agenda" className="btn btn-primary">
            Explora l'agenda
          </Link>
          <Link to="/login" className="btn btn-outline">
            Inicia sessió
          </Link>
        </div>
      </div>
      <div className="stat-strip">
        <div className="stat">
          <div className="v">2.480</div>
          <div className="l">diades</div>
        </div>
        <div className="stat">
          <div className="v">180+</div>
          <div className="l">colles</div>
        </div>
        <div className="stat">
          <div className="v">1926</div>
          <div className="l">des de</div>
        </div>
      </div>
    </div>
  )
}
