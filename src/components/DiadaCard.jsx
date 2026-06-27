import { Link } from 'react-router-dom'

export default function DiadaCard({ diada, assistencia, onMarcarRapid }) {
  const [any, mes, dia] = diada.data.split('-')
  const mesos = ['gen', 'feb', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'des']

  return (
    <div className="card-diada">
      <Link to={`/diada/${diada.id}`} className="card-diada-link">
        <div className="date-badge">
          <div className="d">{dia}</div>
          <div className="m">{mesos[Number(mes) - 1]}</div>
        </div>
        <div className="card-body">
          <div className="nom">{diada.nom}</div>
          <div className="lloc">{diada.poblacio}</div>
          <div className="colles">{diada.colles.join(', ')}</div>
        </div>
      </Link>
      <button
        type="button"
        className={`mark-toggle ${assistencia ? 'done' : ''}`}
        aria-label={assistencia ? 'Assistència marcada, tocar per editar' : 'Marcar assistència'}
        onClick={() => onMarcarRapid(diada)}
      >
        {assistencia && (
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
    </div>
  )
}
