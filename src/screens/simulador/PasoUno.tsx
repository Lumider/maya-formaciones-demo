import { useState, type ReactNode } from 'react'
import { CONFIG, type Sigla } from '../../config/demo.config'
import { dinero } from '../../domain/format'
import { bonoEscalon } from '../../domain/programas'
import {
  campanasDeNivel,
  etiquetaCampana,
  nivelRecomendado,
  opcionesCampanas,
  simularPlan,
  type NivelEligeCrecer,
  type Partida,
} from '../../domain/simulador'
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
  /**
   * Datos reales de la Emprendedora (sus últimas campañas). Con ellos el paso 1 confirma en vez de
   * preguntar y el paso 2 elige el nivel de Elige Crecer, que define el ritmo del plan.
   */
  partida?: Partida | null
  /** Nivel elegido la última vez; null = el recomendado por su ritmo. */
  nivelInicial?: NivelEligeCrecer | null
  /** Bloque sobre las preguntas (p. ej. a quién se está simulando). */
  encabezado?: ReactNode
  textos: TextosPaso
  sonar?: (sonido: Sonido) => void
  onSalir: () => void
  onListo: (activas: number, campanas: number, nivel: NivelEligeCrecer | null) => void
}

const MAX_CAMPANAS = 40
const NIVELES: NivelEligeCrecer[] = [3, 2, 1]

const entero = (texto: string, min: number, max: number): number | null => {
  const n = parseInt(texto, 10)
  return Number.isNaN(n) ? null : Math.min(max, Math.max(min, n))
}

/**
 * Preguntas del simulador en dos pantallas. Sin datos reales: cuántas activas hay hoy y en cuántas
 * campañas quiere llegar (las opciones salen del largo de la metodología; "Elegir otro número" deja
 * escribir cualquiera y avisa si la meta queda muy exigente). Con `partida`: "Así estás hoy" muestra
 * sus datos y deja corregir las activas, y "Tu ritmo" recomienda un nivel de Elige Crecer según las
 * activas que viene sumando; el nivel elegido define en cuántas campañas llega.
 */
export function PasoUno(props: Props) {
  const { textos, partida = null } = props
  const maxActivas = CONFIG.simulador.plan.maxActivas
  const [pantalla, setPantalla] = useState<'activas' | 'campanas'>('activas')
  const [activas, setActivas] = useState(Math.min(maxActivas, Math.max(0, props.activasInicial)))
  const [textoActivas, setTextoActivas] = useState(String(activas))
  const [corrigiendo, setCorrigiendo] = useState(false)
  const cambiarActivas = (n: number) => {
    const valor = Math.min(maxActivas, Math.max(0, n))
    setActivas(valor)
    setTextoActivas(String(valor))
  }
  const corregido = partida !== null && activas !== partida.activas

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

  // Con datos reales: el nivel de Elige Crecer recomendado por su ritmo y el elegido.
  const recomendado = partida ? nivelRecomendado(partida) : null
  const [nivel, setNivel] = useState<NivelEligeCrecer>(() => props.nivelInicial ?? recomendado ?? 3)

  const elegir = (opcion: number | 'otro') => {
    props.sonar?.('toque')
    setEleccion(opcion)
  }
  const elegirNivel = (n: NivelEligeCrecer) => {
    props.sonar?.('toque')
    setNivel(n)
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

  const contador = (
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

        {partida ? (
          <section className="sim-paso" aria-label="Así estás hoy">
            <h1 className="sim-paso__pregunta">{textos.activas}</h1>
            <p className="sim-paso__ayuda">{textos.ayudaActivas}</p>
            <div className="sim-datos">
              <span className="sim-datos__fuente">
                Datos de tu Directora · C{partida.desde}–C{partida.hasta}
              </span>
              <div className="sim-datos__cifras">
                <div className="sim-datos__cifra">
                  <b>{activas}</b>
                  {activas === 1 ? 'activa hoy en tu grupo' : 'activas hoy en tu grupo'}
                  {corregido && <em>Dato corregido por ti</em>}
                </div>
                <div className="sim-datos__cifra">
                  <b>{partida.nuevasEn3}</b>
                  {partida.nuevasEn3 === 1 ? 'activa nueva' : 'activas nuevas'} en tus últimas 3 campañas
                </div>
              </div>
              <dl className="sim-datos__filas">
                {partida.activasPromedio > 0 && (
                  <div>
                    <dt>Repiten pedido</dt>
                    <dd>{Math.round(partida.retencion * 100)} %</dd>
                  </div>
                )}
                <div>
                  <dt>Venta de tu grupo</dt>
                  <dd>{dinero(partida.ventaGP)}</dd>
                </div>
                <div>
                  <dt>Venta personal</dt>
                  <dd>{dinero(partida.ventaPersonal)}</dd>
                </div>
              </dl>
            </div>
            {corrigiendo ? (
              contador
            ) : (
              <button
                className="sim-datos__corregir"
                onClick={() => {
                  props.sonar?.('toque')
                  setCorrigiendo(true)
                }}
              >
                ¿No coincide? Corregir activas
              </button>
            )}
          </section>
        ) : (
          <section className="sim-paso" aria-label="Activas de hoy">
            <h1 className="sim-paso__pregunta">{textos.activas}</h1>
            <p className="sim-paso__ayuda">{textos.ayudaActivas}</p>
            {contador}
            <p className="sim-paso__ayuda">Si no coincide con el número actual, puedes cambiarlas.</p>
          </section>
        )}

        <div className="simulador__pie">
          <fry-button hierarchy="primary" full-width text="Continuar" onfryClick={continuar} />
        </div>
      </div>
    )
  }

  if (partida) {
    const campanasBase = campanasDeNivel(3, base)
    const nuevas = partida.nuevasEn3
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
            Partes con {activas} {activas === 1 ? 'activa' : 'activas'}.{corregido ? ' Recalculamos con tu dato.' : ''}
          </span>
          <u>Cambiar</u>
        </button>

        <section className="sim-paso" aria-label="Tu ritmo">
          <div className="sim-ritmo">
            {nuevas > 0 ? (
              <>
                En tus últimas 3 campañas sumaste <b>{nuevas} {nuevas === 1 ? 'activa nueva' : 'activas nuevas'}</b>. A ese ritmo te
                recomendamos el <b>Nivel {recomendado}</b> de Elige Crecer.
              </>
            ) : (
              <>
                Aún no has sumado activas nuevas en tus últimas 3 campañas. El <b>Nivel 1</b> de Elige Crecer es tu punto de partida.
              </>
            )}
          </div>
          <h1 className="sim-paso__pregunta">¿Con qué nivel de Elige Crecer quieres crecer?</h1>
          <div className="sim-paso__opciones" role="radiogroup" aria-label="Nivel de Elige Crecer">
            {NIVELES.map((n) => {
              const campanasNivel = campanasDeNivel(n, base)
              const llegada = simularPlan(props.sigla, activas, null, campanasNivel, { partida, nivelEligeCrecer: n }).llegada
              return (
                <div key={n} className={`opcion ${nivel === n ? 'opcion--elegida' : ''}`}>
                  <button className="opcion__fila opcion__fila--nivel" role="radio" aria-checked={nivel === n} onClick={() => elegirNivel(n)}>
                    <span className="opcion__radio" aria-hidden="true" />
                    <span className="opcion__detalle">
                      <span>
                        <b>Nivel {n}</b> · Directora en {etiquetaCampana(llegada)}
                        {n === recomendado && <span className="opcion__tag">Recomendado para tu ritmo</span>}
                      </span>
                      <span>
                        {campanasNivel} campañas · Bono {bonoEscalon(n - 1)} cada 3
                      </span>
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
          {recomendado === 3 ? (
            <div className="sim-paso__aviso" role="note">
              <b>El Nivel 3 es el ritmo de la metodología:</b> Directora en {campanasBase} campañas.
            </div>
          ) : (
            <div className="sim-paso__aviso" role="note">
              <div>
                <b>¿Vas con todo para ser Directora en {campanasBase} campañas?</b>
                Elige el Nivel 3 y crece al ritmo de la metodología.
              </div>
              {nivel !== 3 && (
                <button className="sim-paso__aviso-accion" onClick={() => elegirNivel(3)}>
                  Elegir Nivel 3
                </button>
              )}
            </div>
          )}
          <p className="sim-paso__ayuda">
            El Nivel 1 es el mínimo. Cada nivel pide crecer al menos{' '}
            {CONFIG.programas.eligeCrecer.niveles.map((x) => x.activas).join(', ').replace(/, (\d+)$/, ' o $1')} activas en 3
            campañas; si en una campaña no sumas ninguna, el programa vuelve a empezar en la siguiente.
          </p>
        </section>

        <div className="simulador__pie">
          <fry-button hierarchy="primary" full-width text={textos.boton} onfryClick={() => props.onListo(activas, campanasDeNivel(nivel, base), nivel)} />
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
        <fry-button hierarchy="primary" full-width text={textos.boton} onfryClick={() => props.onListo(activas, campanas, null)} />
      </div>
    </div>
  )
}
