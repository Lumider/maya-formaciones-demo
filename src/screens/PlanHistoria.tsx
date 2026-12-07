import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ProximaCampana } from '../components/ProximaCampana'
import { CONFIG } from '../config/demo.config'
import type { Sueno } from '../domain/carrera'
import { dinero, dineroLocal } from '../domain/format'
import type { Plan } from '../domain/simulador'
import { etiquetaCampana } from '../domain/simulador'
import type { Sonido } from '../domain/sonido'
import trofeo from '../assets/figma/mi-carrera-sin/node-trophy.svg'
import trofeoSueno from '../assets/figma/mi-carrera-sin/award.png'

interface Props {
  plan: Plan
  nombre: string
  nivelActual: string
  sueno: Sueno | null
  sonar: (sonido: Sonido) => void
  /** Largo del plan que eligió (null hasta que elige); el plan ya viene armado con él. */
  campanasElegidas: number | null
  onElegirCampanas: (campanas: number) => void
  /** Abre la hoja de requisitos del nivel (índice en CONFIG.niveles). */
  onVerNivel: (indice: number) => void
  onCompartir: () => void
  onVerPlan: () => void
  onCambiar: () => void
  onSalir: () => void
}

type Fondo = 'verde' | 'naranja' | 'crema'
interface Pantalla {
  id: string
  fondo: Fondo
  /** La pantalla pide una acción antes de poder seguir. */
  bloqueada?: boolean
  contenido: ReactNode
}

/** Cuenta de un número a otro, en una serie de objetivos, con pausa entre cada uno. */
function useContador(objetivos: number[], activo: boolean) {
  const [estado, setEstado] = useState({ valor: 0, paso: -1, listo: false })
  const cuadro = useRef(0)
  useEffect(() => {
    if (!activo) return
    let cancelado = false
    let desde = 0
    let i = 0
    const subir = () => {
      if (cancelado) return
      if (i >= objetivos.length) {
        setEstado((e) => ({ ...e, listo: true }))
        return
      }
      const hasta = objetivos[i]
      const inicio = performance.now()
      const duracion = 1100
      const tic = (t: number) => {
        if (cancelado) return
        const p = Math.min(1, (t - inicio) / duracion)
        const suave = 1 - Math.pow(1 - p, 3)
        setEstado({ valor: Math.round(desde + (hasta - desde) * suave), paso: i, listo: false })
        if (p < 1) cuadro.current = requestAnimationFrame(tic)
        else {
          desde = hasta
          i++
          setTimeout(subir, 750)
        }
      }
      cuadro.current = requestAnimationFrame(tic)
    }
    const arranque = setTimeout(subir, 500)
    return () => {
      cancelado = true
      clearTimeout(arranque)
      cancelAnimationFrame(cuadro.current)
    }
  }, [activo, objetivos])
  return estado
}

/**
 * El plan contado como historia (al estilo de Spotify Wrapped): una idea por pantalla,
 * barra de progreso arriba, botón "Siguiente" siempre visible y toque a los lados para moverse.
 * Reutiliza el mismo plan que la vista detallada; nunca avanza sola.
 */
export function PlanHistoria(props: Props) {
  const { plan, nombre, sueno, sonar, campanasElegidas } = props
  const { historia } = CONFIG.simulador
  const [indice, setIndice] = useState(0)

  const inicio = etiquetaCampana(plan.inicio)
  const llegada = etiquetaCampana(plan.llegada)
  // Ganancia acumulada etapa a etapa, para el contador.
  const acumulados = plan.etapas.reduce<number[]>((acc, e) => [...acc, (acc[acc.length - 1] ?? 0) + e.ganancia], [])
  const total = acumulados[acumulados.length - 1]

  const pantallas: Pantalla[] = []

  pantallas.push({
    id: 'portada',
    fondo: 'verde',
    contenido: (
      <>
        <span className="historia__kicker">Tu camino a Directora</span>
        <h1 className="historia__titulo">Prepárate{nombre ? `, ${nombre}` : ''}.</h1>
        <p className="historia__texto">Vas a ver tu plan paso a paso. Es tuyo, y se arma con tu Directora.</p>
        <p className="historia__social">
          <b>{historia.planesArmados.toLocaleString('es-PE')}</b> emprendedoras ya armaron su plan este año. Te toca a ti.
        </p>
      </>
    ),
  })

  // El largo elegido arma el plan; el ritmo se compara con el de la metodología (la lámina).
  const ritmo =
    plan.campanas < plan.campanasBase ? 'Un ritmo exigente' : plan.campanas > plan.campanasBase ? 'Un ritmo más tranquilo' : 'El ritmo de la metodología'
  pantallas.push({
    id: 'campanas',
    fondo: 'naranja',
    bloqueada: campanasElegidas === null,
    contenido:
      campanasElegidas === null ? (
        <>
          <span className="historia__kicker">Tu plan</span>
          <h1 className="historia__titulo">¿En cuántas campañas quieres ser Directora?</h1>
          <div className="historia__opciones" role="group" aria-label="Campañas del plan">
            {historia.campanas.map((n) => (
              <button
                key={n}
                className="historia__opcion"
                onClick={() => {
                  sonar('logro')
                  props.onElegirCampanas(n)
                }}
              >
                {n} campañas
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <span className="historia__kicker">{ritmo}</span>
          <p className="historia__texto">Serías Directora en</p>
          <strong className="historia__cifra historia__cifra--texto">{llegada}</strong>
          <p className="historia__texto">
            Empiezas en {inicio} y llegas en <b>{plan.campanas} campañas</b>, paso a paso.
          </p>
          {plan.campanas !== plan.campanasBase && (
            <p className="historia__social">La metodología lo hace en {plan.campanasBase} campañas.</p>
          )}
        </>
      ),
  })

  pantallas.push({
    id: 'ganancia',
    fondo: 'verde',
    contenido: <Contador acumulados={acumulados} activo={pantallas.length === indice} etiquetas={historia.etiquetasGanancia} />,
  })

  pantallas.push({
    id: 'primer-paso',
    fondo: 'crema',
    contenido: (
      <>
        <span className="historia__kicker">Tu primer paso</span>
        <h1 className="historia__titulo">Todo empieza esta campaña</h1>
        <ProximaCampana datos={plan.proxima} />
      </>
    ),
  })

  plan.etapas.forEach((e, i) => {
    const esMeta = e.nivel.id === 'directora'
    pantallas.push({
      id: `etapa-${e.nivel.id}`,
      fondo: esMeta ? 'naranja' : 'crema',
      contenido: (
        <>
          <span className="historia__kicker">
            Paso {i + 1} de {plan.etapas.length}
          </span>
          {esMeta && <img className="historia__icono" src={trofeo} alt="" />}
          <h1 className="historia__titulo">{esMeta ? `¡Directora desde ${llegada}!` : `Llegas a ${e.nivel.nombre}`}</h1>
          <p className="historia__texto">
            {e.campanas === 1
              ? `${etiquetaCampana(e.desde)} · 1 campaña`
              : `De ${etiquetaCampana(e.desde)} a ${etiquetaCampana(e.hasta)} · ${e.campanas} campañas`}
          </p>
          <strong className="historia__cifra">{e.metaActivas}</strong>
          <p className="historia__texto">activas al cierre de la etapa</p>
          <p className="historia__dato">
            {esMeta ? (
              <>
                En esta etapa ganarías <b>{dineroLocal(e.ganancia)}*</b> y luego <b>desde {dinero(CONFIG.gananciaDirectora)} por campaña*</b>.
              </>
            ) : (
              <>
                En esta etapa ganarías <b>{dineroLocal(e.ganancia)}*</b>
              </>
            )}
          </p>
          <details className="historia__detalle">
            <summary>Ver campaña por campaña</summary>
            <ul>
              {e.porCampana.map((c) => (
                <li key={c.campana}>
                  <span>{etiquetaCampana(c.campana)}</span>
                  <span>
                    <b>{c.meta} activas</b>
                    {c.hoy > 0 && ` · repiten ${c.repiten}`}
                    {c.reactivar > 0 && ` · reactiva ${c.reactivar}`}
                    {c.nuevas > 0 && ` · ${c.nuevas} ${c.nuevas === 1 ? 'nueva' : 'nuevas'}`}
                  </span>
                </li>
              ))}
            </ul>
          </details>
          <button
            className="historia__enlace"
            onClick={() => {
              sonar('abrir')
              props.onVerNivel(e.indiceNivel)
            }}
          >
            Ver qué necesitas
          </button>
        </>
      ),
    })
  })

  if (sueno && sueno.monto !== null && plan.campanaMeta !== null) {
    pantallas.push({
      id: 'sueno',
      fondo: 'verde',
      contenido: (
        <>
          <span className="historia__kicker">Tu sueño</span>
          <img className="historia__icono" src={trofeoSueno} alt="" />
          <h1 className="historia__titulo">{sueno.texto}</h1>
          <p className="historia__texto">
            Con este plan juntarías tu meta de <b>{dineroLocal(sueno.monto)}</b> en <b>{etiquetaCampana(plan.campanaMeta)}</b>
            {plan.campanaMeta < plan.llegada ? ', antes de ser Directora.' : ', ya como Directora.'}
          </p>
        </>
      ),
    })
  }

  pantallas.push({
    id: 'cierre',
    fondo: 'verde',
    contenido: (
      <>
        <span className="historia__kicker">Tu plan</span>
        <div className="historia__tarjeta">
          <span>Mi plan</span>
          <b>Directora en {llegada}</b>
          <ul>
            <li>
              Empiezo en {inicio} · {plan.campanas} campañas
            </li>
            <li>
              Esta campaña: de {plan.proxima.hoy} a {plan.proxima.meta} activas
            </li>
            <li>En el camino ganaría {dineroLocal(total)}*</li>
          </ul>
        </div>
        <p className="historia__texto">No vas sola: arma este plan con tu Directora.</p>
      </>
    ),
  })

  const actual = pantallas[indice]
  const ultima = indice === pantallas.length - 1
  const ir = (delta: number) => {
    const destino = Math.min(pantallas.length - 1, Math.max(0, indice + delta))
    if (destino === indice || (delta > 0 && actual.bloqueada)) return
    sonar('avance')
    setIndice(destino)
  }

  return (
    <section className={`historia historia--${actual.fondo}`} aria-label="Tu plan, paso a paso">
      <div className="historia__progreso" aria-hidden="true">
        {pantallas.map((p, i) => (
          <span key={p.id} className={i < indice ? 'historia__paso--visto' : i === indice ? 'historia__paso--actual' : ''} />
        ))}
      </div>
      <button className="historia__salir" onClick={props.onSalir} aria-label="Salir del plan">
        ×
      </button>

      <div className="historia__cuerpo" key={actual.id}>
        {actual.contenido}
      </div>

      {/* Zonas de toque a los lados, como en una historia: atrás y adelante */}
      {indice > 0 && <button className="historia__zona historia__zona--atras" onClick={() => ir(-1)} aria-label="Anterior" />}
      {!ultima && !actual.bloqueada && <button className="historia__zona historia__zona--adelante" onClick={() => ir(1)} aria-label="Siguiente" />}

      <div className="historia__pie">
        {ultima ? (
          <>
            <fry-button hierarchy="primary" full-width icon-left="whatsapp-outline" text="Compartir con mi Directora" onfryClick={props.onCompartir} />
            <fry-button hierarchy="secondary" full-width text="Ver mi plan completo" onfryClick={props.onVerPlan} />
            <button className="historia__enlace" onClick={props.onCambiar}>
              Cambiar mi plan
            </button>
          </>
        ) : (
          <fry-button hierarchy="primary" full-width text="Siguiente" disabled={actual.bloqueada || undefined} onfryClick={() => ir(1)} />
        )}
      </div>
    </section>
  )
}

function Contador({ acumulados, activo, etiquetas }: { acumulados: number[]; activo: boolean; etiquetas: string[] }) {
  const { valor, paso, listo } = useContador(acumulados, activo)
  // Las etiquetas se toman del final: con 2 etapas, "Muy bien" y "Estupendo".
  const etiqueta = paso < 0 ? 'Llevamos la cuenta' : etiquetas[etiquetas.length - acumulados.length + paso] ?? etiquetas[etiquetas.length - 1]
  return (
    <>
      <span className="historia__kicker">Lo que ganarías en el camino</span>
      <p className="historia__texto historia__etiqueta-cuenta">{etiqueta}</p>
      <strong className="historia__cifra historia__cifra--dinero" aria-live="polite">
        {dineroLocal(valor)}
      </strong>
      <p className="historia__texto">hasta ser Directora*</p>
      <p className={`historia__dato historia__remate ${listo ? 'historia__remate--visible' : ''}`}>
        Y luego, <b>desde {dinero(CONFIG.gananciaDirectora)} cada campaña*</b> como Directora.
      </p>
    </>
  )
}
