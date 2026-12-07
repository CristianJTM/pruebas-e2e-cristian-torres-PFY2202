/**
 * Devuelve una fecha futura en formato YYYY-MM-DD, el que espera
 * <input type="date">. Se calcula en tiempo de ejecución para que el test
 * no quede obsoleto cuando pase la fecha hardcodeada.
 */
export function fechaFuturaISO(dias = 30) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)

  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${fecha.getFullYear()}-${mes}-${dia}`
}
