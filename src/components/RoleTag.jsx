const LABELS = { pinya: 'pinya', veure: 'a veure', casa: 'casa' }

export default function RoleTag({ rol }) {
  if (!rol) return null
  return <span className={`role-tag ${rol}`}>{LABELS[rol]}</span>
}
