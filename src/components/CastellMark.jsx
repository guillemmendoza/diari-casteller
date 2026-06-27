export default function CastellMark({ size = 'sm' }) {
  if (size === 'lg') {
    return (
      <div className="mark mark-lg" aria-hidden="true">
        <div style={{ width: 32 }} />
        <div style={{ width: 56 }} />
        <div style={{ width: 80 }} />
        <div style={{ width: 104 }} />
      </div>
    )
  }
  return (
    <div className="mark mark-sm" aria-hidden="true">
      <div style={{ width: 8 }} />
      <div style={{ width: 13 }} />
      <div style={{ width: 18 }} />
    </div>
  )
}
