import { formatearFecha, formatearPrecio } from '../../lib/formato.js'
import AvailabilityBadge from './AvailabilityBadge.jsx'
import ReserveButton from './ReserveButton.jsx'

/**
 * Tarjeta de un hotel proveniente de GraphQL.
 * Es presentacional: el alta/baja de la reserva la decide el contenedor.
 */
export default function HotelCard({ hotel, enReserva = false, onAgregar }) {
  const {
    nombre,
    categoria,
    precioNoche,
    disponible,
    disponibleDesde,
    disponibleHasta,
  } = hotel

  return (
    <article className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-bold text-slate-900">{nombre}</h3>
        <AvailabilityBadge disponible={disponible} />
      </div>

      <p className="mt-3 text-sm font-medium text-slate-700">⭐ {categoria}</p>
      {(disponibleDesde || disponibleHasta) && (
        <p className="mt-1 text-xs text-slate-500">
          🗓️ Disponibilidad: {formatearFecha(disponibleDesde)} –{' '}
          {formatearFecha(disponibleHasta)}
        </p>
      )}
      <p className="mt-3 text-lg font-extrabold text-brand-700">
        {formatearPrecio(precioNoche)}
        <span className="ml-1 text-sm font-medium text-slate-500">/ noche</span>
      </p>

      <div className="mt-auto pt-4">
        <ReserveButton
          disponible={disponible}
          enReserva={enReserva}
          onAgregar={onAgregar}
        />
      </div>
    </article>
  )
}
