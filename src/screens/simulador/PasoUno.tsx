import { useState, type ReactNode } from 'react'
import { CONFIG, type Sigla } from '../../config/demo.config'
import { opcionesCampanas, simularPlan } from '../../domain/simulador'
import type { Sonido } from '../../domain/sonido'

/** Textos del paso 1 en segunda persona (la Emprendedora) o sobre la candidata (la Directora). */
export interface TextosPaso {
  activas: string
  ayudaActivas: string
  /** Resumen del paso 1 que se muestra sobre la pregunta de campañas: "Hoy tienes 3 activas". */
  resumenActivas: (activas: number) => string
  campanas: string
  /** Aviso cuando elige menos campañas que la opción más corta. */
  alerta: (campanas: number, nuevasPorCampana: number) => string
  boton: string
}

interface Props {
  sigla: Sigla
  /** Activas con las que se entra: las que Maya ya conoce o las de la última simulación. */
  activasInicial: number
  /** Largo elegido la última vez; null = el que recomienda la metodología. */
  campanasInicial: number | null
  /** Bloque sobre las preguntas (p. ej. a quién se está simulando). */
  encabezado?: ReactNode
  textos: TextosPaso
  sonar?: (sonido: Sonido) => void
  onSalir: () => void
  onListo: (activas: number, campanas: number) => void
}

const MAX_CAMPANAS = 40

const entero = (texto: string, min: number, max: number): number | null => {
  const n = parseInt(texto, 10)
  return Number.isNaN(n) ? null : Math.min(max, Math.max(min, n))
}

/**
 * Preguntas del simulador en dos pantallas: cuántas activas hay hoy y en cuántas campañas quiere llegar.
 * Las opciones de campañas salen del largo de la metodología (la del medio, recomendada);
 * "Elegir otro número" deja escribir cualquiera y avisa si la meta queda muy exigente.
 */
export function PasoUno(props: Props) {
  const { textos } = props
  const maxActivas = CONFIG.simulador.plan.maxActivas
  const [pantalla, setPantalla] = useState<'activas' | 'campanas'>('activas')
  const [activas, setActivas] = useState(Math.min(maxActivas, Math.max(0, props.activasInicial)))
  const [textoActivas, setTextoActivas] = useState(String(activas))
  const cambiarActivas = (n: number) => {
    const valor = Math.min(maxActivas, Math.max(0, n))
    setActivas(valor)
    setTextoActivas(String(valor))
  }

  const base = simularPlan(props.sigla, activas, null).campanasBase
  const opciones = opcionesCampanas(base)

  // Qué opción está marcada: una de las tres (por posición) u "otro número".
  const [eleccion, setEleccion] = useState<number | 'otro'>(() => {
    if (props.campanasInicial === null) return 1
    const i = opcionesCampanas(simularPlan(props.sigla, activas, null).campanasBase).indexOf(props.campanasInicial)
    return i === -1 ? 'otro' : i
  })
  const [otro, setOtro] = useState(props.campanasInicial ?? base)
  const [textoOtro, setTextoOtro] = useState(String(props.campanasInicial ?? base))

  const campanas = eleccion === 'otro' ? otro : opciones[eleccion]
  // Con menos campañas que la opción más corta, la meta es exigente: se avisa cuántas nuevas pide por campaña.
  const exigente = campanas < opciones[0]
  const nuevasPorCampana = exigente
    ? Math.max(...simularPlan(props.sigla, activas, null, campanas).etapas.flatMap((e) => e.porCampana.map((c) => c.nuevas)))
    : 0

  const elegir = (opcion: number | 'otro') => {
    props.sonar?.('toque')
    setEleccion(opcion)
  }
  const continuar = () => {
    props.sonar?.('avance')
    setPantalla('campanas')
    window.scrollTo({ top: 0 })
  }
  const volver = () => {
    props.sonar?.('toque')
    setPantalla('activas')
    window.scrollTo({ top: 0 })
  }

  const progreso = (
    <div className="sim-pasos" aria-label={`Paso ${pantalla === 'activas' ? 1 : 2} de 2`}>
      <span className="sim-pasos__barra sim-pasos__barra--hecha" />
      <span className={`sim-pasos__barra ${pantalla === 'campanas' ? 'sim-pasos__barra--hecha' : ''}`} />
      <span className="sim-pasos__texto">Paso {pantalla === 'activas' ? 1 : 2} de 2</span>
    </div>
  )

  if (pantalla === 'activas') {
    return (
      <div className="simulador">
        <div className="simulador__barra">
          <button className="regresar" onClick={props.onSalir}>
            <fry-icon name="chevron-left-outline" size="16" />
            Regresar
          </button>
        </div>
        {progreso}
        {props.encabezado}

        <section className="sim-paso" aria-label="Activas de hoy">
          <h1 className="sim-paso__pregunta">{textos.activas}</h1>
          <p className="sim-paso__ayuda">{textos.ayudaActivas}</p>
          <div className="contador">
            <button
              className="contador__boton"
              aria-label="Una activa menos"
              disabled={activas <= 0}
              onClick={() => {
                props.sonar?.('toque')
                cambiarActivas(activas - 1)
              }}
            >
              −
            </button>
            <label className="contador__centro">
              <input
                className="contador__numero"
                type="number"
                inputMode="numeric"
                min={0}
                max={maxActivas}
                value={textoActivas}
                aria-label="Activas hoy"
                onChange={(e) => {
                  setTextoActivas(e.target.value)
                  const n = entero(e.target.value, 0, maxActivas)
                  if (n !== null) setActivas(n)
                }}
                onBlur={() => setTextoActivas(String(activas))}
              />
              <span>{activas === 1 ? 'activa hoy' : 'activas hoy'}</span>
            </label>
            <button
              className="contador__boton"
              aria-label="Una activa más"
              disabled={activas >= maxActivas}
              onClick={() => {
                props.sonar?.('toque')
                cambiarActivas(activas + 1)
              }}
            >
              +
            </button>
          </div>
          <p className="sim-paso__ayuda">Si no coincide con el número actual, puedes cambiarlas.</p>
        </section>

        <div className="simulador__pie">
          <fry-button hierarchy="primary" full-width text="Continuar" onfryClick={continuar} />
        </div>
      </div>
    )
  }

  return (
    <div className="simulador">
      <div className="simulador__barra">
        <button className="regresar" onClick={volver}>
          <fry-icon name="chevron-left-outline" size="16" />
          Regresar
        </button>
      </div>
      {progreso}
      {props.encabezado}

      <button className="sim-paso__resumen" onClick={volver}>
        <fry-icon name="check-circle-filled" size="20" />
        <span>
          {textos.resumenActivas(activas)}
        </span>
        <u>Cambiar</u>
      </button>

      <section className="sim-paso" aria-label="Campañas del plan">
        <h1 className="sim-paso__pregunta">{textos.campanas}</h1>
        <div className="sim-paso__opciones" role="radiogroup" aria-label="Campañas">
          {opciones.map((n, i) => (
            <div key={n} className={`opcion ${eleccion === i ? 'opcion--elegida' : ''}`}>
              <button className="opcion__fila" role="radio" aria-checked={eleccion === i} onClick={() => elegir(i)}>
                <span className="opcion__radio" aria-hidden="true" />
                <b>{n}</b>
                <span>campañas</span>
                {i === 1 && <span className="opcion__tag">Recomendado</span>}
              </button>
            </div>
          ))}
          <div className={`opcion ${eleccion === 'otro' ? 'opcion--elegida' : ''}`}>
            <button className="opcion__fila" role="radio" aria-checked={eleccion === 'otro'} onClick={() => elegir('otro')}>
              <span className="opcion__radio" aria-hidden="true" />
              <span>Elegir otro número</span>
            </button>
            {eleccion === 'otro' && (
              <div className="opcion__otro">
                <label className="sim-paso__contador">
                  <input
                    className="sim-paso__numero"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_CAMPANAS}
                    value={textoOtro}
                    aria-label="Número de campañas"
                    autoFocus
                    onChange={(e) => {
                      setTextoOtro(e.target.value)
                      const n = entero(e.target.value, 1, MAX_CAMPANAS)
                      if (n !== null) setOtro(n)
                    }}
                    onBlur={() => setTextoOtro(String(otro))}
                  />
                  <span>campañas</span>
                </label>
                <p className="sim-paso__ayuda">Puedes elegir el número que quieras.</p>
              </div>
            )}
          </div>
        </div>
        {exigente && (
          <div className="sim-paso__alerta" role="alert">
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 2.5 18.5 17h-17L10 2.5Z" fill="#c9a24a" />
              <path d="M10 7.5v4.5M10 14.5v.5" stroke="#1c1f28" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <div>
              <b>Es una meta muy exigente</b>
              {textos.alerta(campanas, nuevasPorCampana)}
            </div>
          </div>
        )}
      </section>

      <div className="simulador__pie">
        <fry-button hierarchy="primary" full-width text={textos.boton} onfryClick={() => props.onListo(activas, campanas)} />
      </div>
    </div>
  )
}
