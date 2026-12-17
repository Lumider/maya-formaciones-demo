import { useState, type ReactNode } from 'react'
import { CONFIG } from '../../config/demo.config'
import type { Sueno } from '../../domain/carrera'
import { conMontos, dinero, dineroLocal } from '../../domain/format'
import { etiquetaCampana, type EtapaPlan, type Plan } from '../../domain/simulador'
import type { Sonido } from '../../domain/sonido'
import checkCircle from '../../assets/figma/simulador-v1/check-circle.svg'
import estrella from '../../assets/figma/simulador-v1/star.svg'
import enviar from '../../assets/figma/simulador-v1/send.svg'
import usuarias from '../../assets/figma/simulador-v1/users.svg'
import trofeo from '../../assets/figma/simulador-v1/trophy.svg'
import chevronArriba from '../../assets/figma/simulador-v1/chevron-up.svg'
import chevronAbajo from '../../assets/figma/simulador-v1/chevron-down.svg'
import trofeoSueno from '../../assets/figma/mi-carrera-sin/award.png'

interface Props {
  plan: Plan
  /** Nombre del nivel que tiene hoy. */
  nivelHoy: string
  /** Vista de la Directora: nombre corto de la candidata; los textos pasan a tercera persona. */
  candidata?: string
  /** Bloque entre "Regresar" y el encabezado (p. ej. el aviso de plan compartido). */
  aviso?: ReactNode
  /** Contenido extra al final de cada etapa abierta (p. ej. qué hace cada una). */
  extraEtapa?: (etapa: EtapaPlan) => ReactNode
  /** Texto extra en el cuadro de llegada (p. ej. el bono de formación). */
  metaExtra?: ReactNode
  sueno?: Sueno | null
  acciones: ReactNode
  notas: ReactNode
  /** Abre la hoja de requisitos del nivel (índice en CONFIG.niveles). */
  onVerNivel?: (indice: number) => void
  onRegresar: () => void
  sonar: (sonido: Sonido) => void
}

const ICONO_NIVEL: Record<string, string> = { cem: estrella, cemSenior: enviar, aspirante: usuarias, directora: trofeo }

/**
 * El plan armado: dónde está hoy, cada etapa desplegable con sus campañas y de dónde sale la
 * ganancia, y la llegada a Directora. Lo usan la Emprendedora (su plan) y la Directora (el de su candidata).
 */
export function PlanDetalle(props: Props) {
  const { plan, candidata, sonar } = props
  const { fuentesDetalle } = CONFIG.simulador.plan
  const [abierta, setAbierta] = useState(0)

  const inicio = etiquetaCampana(plan.inicio)
  const llegada = etiquetaCampana(plan.llegada)
  const hoy = plan.proxima
  const primera = plan.etapas[0]
  const gana = candidata ? 'Ganaría' : 'Ganarías'
  const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

  const activas = (n: number) => plural(n, 'activa', 'activas')
  // Qué hace esta campaña, en una frase: "Mantén tus 5, recupera 1 y suma 4 nuevas esta campaña."
  const partes: string[] = []
  if (hoy.repiten > 0) partes.push(candidata ? `mantiene sus ${hoy.repiten}` : `mantén tus ${hoy.repiten}`)
  if (hoy.reactivar > 0) partes.push(`recupera ${hoy.reactivar}`)
  partes.push(`suma ${plural(hoy.nuevas, 'nueva', 'nuevas')}`)
  const frase = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0]
  const sumaHoy = `${frase.charAt(0).toUpperCase()}${frase.slice(1)} esta campaña.`

  return (
    <div className="simulador">
      <div className="simulador__barra">
        <button className="regresar" onClick={props.onRegresar}>
          <fry-icon name="chevron-left-outline" size="16" />
          Regresar
        </button>
      </div>

      {props.aviso}

      <header className="plan-cab">
        <span className="plan-tag">{candidata ? `Plan de ${candidata}` : 'Tu plan'}</span>
        <h1>
          {candidata ? (
            <>
              {candidata} sería Directora en <span className="acento">{llegada}</span>
            </>
          ) : (
            `Serías Directora en ${llegada}`
          )}
        </h1>
        <p>
          {candidata ? 'Empieza' : 'Empiezas'} en {inicio} · {plan.campanas} campañas
          {candidata ? '' : ` · Elige Crecer Nivel ${plan.nivelEligeCrecer}`}.
        </p>
      </header>

      <section className="hoy" aria-label="Esta campaña">
        <div className="hoy__cab">
          <span className="marca">
            <img src={checkCircle} alt="" />
          </span>
          <div>
            <b>Hoy {candidata ? `${candidata} es` : 'eres'} {props.nivelHoy}</b>
            <span>Esta campaña · {inicio}</span>
          </div>
        </div>
        <div className="hoy__datos">
          <div className="hoy__dato">
            {candidata ? `${candidata} tiene` : 'Hoy tienes'}
            <b>{hoy.hoy}</b>
            {hoy.hoy === 1 ? 'activa' : 'activas'}
          </div>
          <span className="hoy__flecha" aria-hidden="true">
            →
          </span>
          <div className="hoy__dato">
            {candidata ? 'Su meta' : 'Tu meta'}
            <b>{hoy.meta}</b>
            activas
          </div>
        </div>
        <p className="hoy__suma">{sumaHoy}</p>
        <div className="hoy__cajas">
          <div className="caja">
            {candidata ? 'Mantiene' : 'Mantén'}
            <b>{hoy.repiten}</b>
          </div>
          <div className="caja">
            Nuevas
            <b>{hoy.nuevas}</b>
          </div>
          {hoy.reactivar > 0 && (
            <div className="caja">
              Recupera
              <b>{hoy.reactivar}</b>
            </div>
          )}
        </div>
        <div className="hoy__cajas">
          <div className="caja">
            Venta {candidata ? 'de su' : 'de tu'} grupo
            <b>{dineroLocal(hoy.venta)}</b>
          </div>
          <div className="caja caja--gana">
            {gana}
            <b>{dineroLocal(hoy.ganancia)}*</b>
          </div>
        </div>
        <p className="hoy__llegas">
          {candidata ? 'Llega' : 'Llegas'} a {primera.nivel.nombre} en {etiquetaCampana(primera.hasta)}.
        </p>
      </section>

      <div className="etapas">
        {plan.etapas.map((e, i) => {
          const estaAbierta = abierta === i
          const detalle = conMontos(e.desglose.map((d) => `${d.etiqueta}: ${fuentesDetalle[d.fuente]}.`).join(' '))
          return (
            <section key={e.nivel.id} className={`etapa etapa--${e.nivel.id} ${estaAbierta ? 'etapa--abierta' : ''}`} aria-label={e.nivel.nombre}>
              <button
                className="etapa__cab"
                aria-expanded={estaAbierta}
                onClick={() => {
                  sonar('toque')
                  setAbierta(estaAbierta ? -1 : i)
                }}
              >
                <span className="marca">
                  <img src={ICONO_NIVEL[e.nivel.id] ?? estrella} alt="" />
                </span>
                <span className="etapa__textos">
                  {e.nivel.nombre}
                  {!estaAbierta && (
                    <span className="etapa__gana">
                      {gana} {dineroLocal(e.ganancia)}*
                    </span>
                  )}
                </span>
                <img className="etapa__chevron" src={estaAbierta ? chevronArriba : chevronAbajo} alt="" />
              </button>

              {estaAbierta && (
                <>
                  <p className="etapa__meta">
                    {candidata ? 'Cierra' : 'Cierras'} con <b>{e.metaActivas} activas</b> y una venta de grupo de{' '}
                    <b>{e.umbralVenta !== null ? dinero(e.umbralVenta) : dineroLocal(e.porCampana[e.porCampana.length - 1].venta)}</b>
                    {e.umbralVenta !== null ? ', lo que pide el ascenso.' : '.'}
                  </p>
                  <ul className="etapa__campanas" aria-label="Campaña por campaña">
                    {e.porCampana.map((c) => (
                      <li key={c.campana} className={`etapa-campana ${c.campana === plan.inicio ? 'etapa-campana--actual' : ''}`}>
                        <span className="etapa-campana__cuando">
                          {etiquetaCampana(c.campana)}
                          {c.campana === plan.inicio && <span>Esta campaña</span>}
                        </span>
                        <span className="etapa-campana__texto">
                          <b>Trae {plural(c.nuevas, 'activa nueva', 'activas nuevas')}</b>
                          {candidata ? 'Cierra' : 'Cierras'} con {activas(c.meta)}
                          <span>
                            {candidata ? 'Gana' : 'Ganas'} {dineroLocal(c.ganancia)}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="fuentes">
                    <span className="fuentes__titulo">De dónde sale {candidata ? 'su' : 'tu'} ganancia</span>
                    {e.desglose.map((d) => (
                      <div className="fuentes__fila" key={d.fuente}>
                        <span>{d.etiqueta}</span>
                        <b>{dineroLocal(d.monto)}</b>
                      </div>
                    ))}
                    <div className="fuentes__fila fuentes__total">
                      <span>Total de la etapa</span>
                      <b>{dineroLocal(e.ganancia)}*</b>
                    </div>
                    <span className="fuentes__nota">{detalle}</span>
                  </div>
                  {props.extraEtapa?.(e)}
                  {props.onVerNivel && (
                    <button
                      className="etapa__enlace"
                      onClick={() => {
                        sonar('abrir')
                        props.onVerNivel?.(e.indiceNivel)
                      }}
                    >
                      Ver requisitos
                    </button>
                  )}
                </>
              )}
            </section>
          )
        })}
      </div>

      <div className="meta">
        <b>¡{candidata ? `${candidata} es Directora` : 'Directora'} desde {llegada}!</b>
        <p>
          {gana} desde {dinero(CONFIG.gananciaDirectora)} por campaña*
        </p>
        {props.metaExtra}
      </div>

      {props.sueno && props.sueno.monto !== null && plan.campanaMeta !== null && (
        <div className="plan-sueno">
          <img src={trofeoSueno} alt="" />
          <div>
            <b>Tu sueño: {props.sueno.texto}</b>
            <p>
              Con este plan juntarías tu meta de {dineroLocal(props.sueno.monto)} en <b>{etiquetaCampana(plan.campanaMeta)}</b>
              {plan.campanaMeta < plan.llegada ? ', antes de ser Directora.' : ', ya como Directora.'}
            </p>
          </div>
        </div>
      )}

      <div className="plan-acciones">{props.acciones}</div>
      <div className="plan-notas">{props.notas}</div>
    </div>
  )
}
