import { describe, it, expect } from 'vitest'
import { fechaHoyISO, validarCheckout } from './validarCheckout.js'

describe('validarCheckout', () => {
  const formularioValido = {
    nombre: 'Cristian Torres',
    email: 'cristian@correo.cl',
    fechaViaje: '2999-01-01',
  }

  it('fechaHoyISO devuelve una fecha en formato YYYY-MM-DD', () => {
    expect(fechaHoyISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })

  it('acepta un formulario válido', () => {
    expect(validarCheckout(formularioValido)).toEqual({})
  })

  it('acepta la fecha de hoy como válida', () => {
    const errores = validarCheckout({
      ...formularioValido,
      fechaViaje: fechaHoyISO(),
    })
    expect(errores).toEqual({})
  })

  it('rechaza un nombre con menos de 3 caracteres', () => {
    const errores = validarCheckout({ ...formularioValido, nombre: 'Ab' })
    expect(errores.nombre).toMatch(/mínimo 3/i)
    expect(errores.email).toBeUndefined()
  })

  it('rechaza un email inválido', () => {
    const errores = validarCheckout({
      ...formularioValido,
      email: 'sin-arroba',
    })
    expect(errores.email).toMatch(/email válido/i)
  })

  it('rechaza una fecha vacía', () => {
    const errores = validarCheckout({ ...formularioValido, fechaViaje: '' })
    expect(errores.fechaViaje).toMatch(/selecciona la fecha/i)
  })

  it('rechaza una fecha pasada', () => {
    const errores = validarCheckout({
      ...formularioValido,
      fechaViaje: '2000-01-01',
    })
    expect(errores.fechaViaje).toMatch(/hoy o posterior/i)
  })

  it('acumula varios errores a la vez', () => {
    const errores = validarCheckout({ nombre: '', email: '', fechaViaje: '' })
    expect(Object.keys(errores)).toEqual(
      expect.arrayContaining(['nombre', 'email', 'fechaViaje']),
    )
  })
})
