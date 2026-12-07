import { useState, type ReactNode } from 'react'
import { CONFIG } from '../config/demo.config'
import type { Sonido } from '../domain/sonido'

interface Props {
  pregunta: string
  ayuda: string
  /** Activas que Maya ya conoce: la usuaria solo confirma o corrige. */
  inicial: number
  /** Bloque opcional sobre la pregunta (p. ej. a quién se está simulando). */
  encabezado?: ReactNode
  textoFinal: string
  sonar?: (sonido: Sonido) => void
  onSalir: () => void
  onListo: (activas: number) => void
}

/**
 * Única pregunta del simulador: cuántas activas hay hoy en el grupo.
 * Botones grandes de menos y más; no hay que escribir nada.
 */
export function PreguntaActivas(props: Props) {
  const max = CONFIG.simulador.plan.maxActivas
  const [activas, setActivas] = useState(Math.min(max, Math.max(0, props.inicial)))
  const mover = (delta: number) => {
    props.sonar?.('toque')
    setActivas((a) => Math.min(max, Math.max(0, a + delta)))
  }

  return (
    <div className="simulador">
      <div className="simulador__barra">
        <button className="regresar" onClick={props.onSalir}>
          <fry-icon name="chevron-left-outline" size="16" />
          Regresar
        </button>
      </div>

      {props.encabezado}
      <h1 className="simulador__pregunta">{props.pregunta}</h1>
      <p className="simulador__ayuda">{props.ayuda}</p>

      <div className="contador" role="group" aria-label="Activas">
        <button className="contador__boton" onClick={() => mover(-1)} disabled={activas === 0} aria-label="Una menos">
          −
        </button>
        <div className="contador__valor" aria-live="polite">
          <b>{activas}</b>
          <span>{activas === 1 ? 'activa' : 'activas'}</span>
        </div>
        <button className="contador__boton" onClick={() => mover(1)} disabled={activas === max} aria-label="Una más">
          +
        </button>
      </div>

      <div className="simulador__pie">
        <fry-button hierarchy="primary" full-width text={props.textoFinal} onfryClick={() => props.onListo(activas)} />
      </div>
    </div>
  )
}
