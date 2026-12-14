export default function AvailabilityBadge({ disponible }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        disponible
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-slate-100 text-slate-500'
      }`}
    >
      {disponible ? 'Disponible' : 'Agotado'}
    </span>
  )
}
