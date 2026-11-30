import { describe, it, expect } from 'vitest'
import {
  formatearFecha,
  formatearFechaHora,
  formatearPrecio,
} from './formato.js'

describe('formato', () => {
  describe('formatearPrecio', () => {
    it('formatea un número como precio en CLP', () => {
      const resultado = formatearPrecio(920000)
      expect(resultado).toContain('$')
      expect(resultado).toContain('920')
    })

    it('formatea el cero como precio', () => {
      expect(formatearPrecio(0)).toContain('$')
    })

    it('devuelve «—» cuando el valor no es un número', () => {
      expect(formatearPrecio('920000')).toBe('—')
      expect(formatearPrecio(null)).toBe('—')
      expect(formatearPrecio(undefined)).toBe('—')
    })

    it('devuelve «—» cuando el valor es NaN', () => {
      expect(formatearPrecio(Number.NaN)).toBe('—')
    })
  })

  describe('formatearFecha', () => {
    it('formatea una fecha ISO larga en español', () => {
      const resultado = formatearFecha('2026-12-15')
      expect(resultado).toContain('diciembre')
      expect(resultado).toContain('2026')
      expect(resultado).toContain('15')
    })

    it('devuelve «—» para un string vacío', () => {
      expect(formatearFecha('')).toBe('—')
    })

    it('devuelve «—» cuando el valor no es un string', () => {
      expect(formatearFecha(20261215)).toBe('—')
      expect(formatearFecha(null)).toBe('—')
    })

    it('devuelve el valor original si la fecha no es válida', () => {
      expect(formatearFecha('2026-00-00')).toBe('2026-00-00')
      expect(formatearFecha('no-fecha')).toBe('no-fecha')
    })
  })

  describe('formatearFechaHora', () => {
    it('formatea un timestamp ISO', () => {
      const resultado = formatearFechaHora('2026-12-15T10:30:00.000Z')
      expect(resultado).toContain('2026')
    })

    it('devuelve «—» cuando el valor está vacío', () => {
      expect(formatearFechaHora('')).toBe('—')
      expect(formatearFechaHora(null)).toBe('—')
      expect(formatearFechaHora(undefined)).toBe('—')
    })

    it('devuelve el valor original si no es una fecha válida', () => {
      expect(formatearFechaHora('no-es-fecha')).toBe('no-es-fecha')
    })
  })
})
