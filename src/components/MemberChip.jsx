export default function MemberChip({ children }) {
  return (
    <div className="member-chip">
      <span className="member-chip-ic" aria-hidden="true">
        <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
          <path d="M5 13l4 4L19 7" />
        </svg>
      </span>
      {children}
    </div>
  )
}
