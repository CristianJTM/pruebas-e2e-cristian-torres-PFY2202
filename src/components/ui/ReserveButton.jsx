export default function ReserveButton({
  disponible,
  enReserva = false,
  onAgregar,
}) {
  const bloqueado = !disponible || !onAgregar

  return (
    <button
      type="button"
      onClick={onAgregar}
      disabled={bloqueado}
      aria-pressed={enReserva}
      className={`w-full rounded-lg px-4 py-2 text-sm font-semibold transition ${
        bloqueado
          ? 'cursor-not-allowed bg-slate-100 text-slate-400'
          : enReserva
            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
            : 'bg-brand-600 text-white hover:bg-brand-700'
      }`}
    >
      {!disponible
        ? 'No disponible'
        : enReserva
          ? '✓ En la reserva'
          : '+ Agregar a la reserva'}
    </button>
  )
}
