import { useState } from 'react'
import { HojaInferior } from '../../components/HojaInferior'
import { NotaLegal } from '../../components/NotaLegal'
import { CONFIG } from '../../config/demo.config'
import { estadoNodo, indiceNivel } from '../../domain/carrera'
import { datosPais, dinero } from '../../domain/format'
import { useDemo } from '../../state/store'
import trofeo from '../../assets/figma/mi-carrera-sin/node-trophy.svg'
import estrellaGris from '../../assets/figma/mi-carrera-sin/node-star-grey-24.svg'
import estrellaBlanca from '../../assets/figma/mi-carrera-sin/node-star-white.svg'
import check from '../../assets/figma/mi-carrera-sin/node-check-white.svg'

// Mismos íconos de nodo que el CaminoCarrera de Mi carrera.
const ICONOS_NODO = { anterior: check, actual: estrellaBlanca, siguiente: estrellaGris, masAdelante: estrellaGris } as const

interface Props {
  onMasAdelante: () => void
  /** Se llama con el sueño ya guardado: pasa a la pantalla del plan. */
  onArmarPlan: () => void
}

/** Flujo directo · Pantalla 1: su realidad, la brecha hacia Directora y el sueño en la misma vista. */
export function FlujoDosHoy({ onMasAdelante, onArmarPlan }: Props) {
  const { sesion, perfil, mio, guardarSueno, sonar, avisar } = useDemo()
  const { opciones, otro, maxCaracteresOtro } = CONFIG.suenos
  const { hoy } = CONFIG.flujoDos
  const actual = indiceNivel(perfil)
  const nivel = CONFIG.niveles[actual]

  const previo = mio.sueno
  const [opcion, setOpcion] = useState<string | null>(previo?.opcion ?? null)
  const [textoOtro, setTextoOtro] = useState(previo?.opcion === otro ? previo.texto : '')
  const [monto, setMonto] = useState(previo?.monto ? String(previo.monto) : '')
  const [reproduciendo, setReproduciendo] = useState(false)

  const esOtro = opcion === otro
  const listo = opcion !== null && (!esOtro || textoOtro.trim().length > 0)

  const armarPlan = () => {
    if (!listo || opcion === null) return
    const montoNumero = Number(monto) > 0 ? Math.round(Number(monto)) : null
    guardarSueno({ opcion, texto: esOtro ? textoOtro.trim() : opcion, monto: montoNumero })
    sonar('avance')
    onArmarPlan()
  }

  const verVideo = () => {
    if (!navigator.onLine) {
      avisar('No hay conexión para reproducir el video.')
      return
    }
    sonar('toque')
    setReproduciendo(true)
  }

  return (
    <HojaInferior
      etiqueta="Tu hoy y tu camino"
      className="hoja--flujo"
      conCerrar
      onCerrar={onMasAdelante}
      pie={
        <>
          <fry-button hierarchy="secondary" full-width text="Más adelante" onfryClick={onMasAdelante} />
          <fry-button hierarchy="primary" full-width text="Armar mi plan" disabled={!listo} onfryClick={armarPlan} />
        </>
      }
    >
      <div className="flujo__cabecera flujo__cabecera--con-x">
        <h2 className="flujo__titulo">{sesion?.nombre ? `${sesion.nombre}, así` : 'Así'} va tu negocio hoy</h2>
        <p className="flujo__apoyo">
          Eres <b>{nivel.nombre}</b> y tu ganancia de C{CONFIG.campana.actual} va en{' '}
          <b>{dinero(perfil.gananciaActual ?? 0)}</b>.
        </p>
      </div>

      <div className="camino-mini" aria-label="Tu posición en la carrera">
        {CONFIG.niveles.map((n, i) => {
          const estado = estadoNodo(i, actual)
          const esMeta = n.id === 'directora' && estado !== 'actual' && estado !== 'anterior'
          return (
            <span
              key={n.id}
              className={`camino-mini__nodo camino-mini__nodo--${estado} ${esMeta ? 'camino-mini__nodo--meta' : ''}`}
            >
              <span className="camino-mini__punto">
                <img src={esMeta ? trofeo : ICONOS_NODO[estado]} alt="" />
              </span>
              <small>{n.corto}</small>
              {estado === 'actual' && <span className="nodo__aqui">Estás aquí</span>}
            </span>
          )
        })}
      </div>

      <div className="brecha">
        <b className="brecha__titulo">{hoy.brechaTitulo}</b>
        <p className="brecha__cifras">
          <span>{dinero(perfil.gananciaActual ?? 0)} hoy</span>
          <fry-icon name="arrow-right-outline" size="20" />
          <b className="acento">desde {dinero(CONFIG.gananciaDirectora)}*</b>
        </p>
        <p className="brecha__detalle">{hoy.brechaDetalle}</p>
        {reproduciendo ? (
          <iframe
            className="brecha__video"
            src={`https://www.youtube-nocookie.com/embed/${CONFIG.video.youtubeId}?autoplay=1&playsinline=1&rel=0`}
            title="Video: así gana una Directora"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button className="brecha__play" onClick={verVideo}>
            <span className="brecha__play-boton">
              <fry-icon name="play-filled" size="20" />
            </span>
            {hoy.video}
          </button>
        )}
      </div>

      <div className="flujo__pregunta">
        <h3>{hoy.pregunta}</h3>
        <div className="sueno__chips" role="radiogroup" aria-label="Tu sueño">
          {[...opciones, otro].map((o) => (
            <fry-chip
              key={o}
              type="choice"
              size="small"
              name="sueno-hoy"
              label={o}
              value={o}
              checked={opcion === o}
              onfryChange={() => {
                sonar('toque')
                setOpcion(o)
              }}
            />
          ))}
        </div>
        {esOtro && (
          <input
            className="campo__input sueno__otro"
            type="text"
            placeholder="Escribe tu sueño"
            aria-label="Escribe tu sueño"
            maxLength={maxCaracteresOtro}
            autoFocus
            value={textoOtro}
            onChange={(e) => setTextoOtro(e.target.value)}
          />
        )}
        <fry-input-currency
          class="flujo-dos__monto"
          currency={datosPais().moneda}
          integer
          name="monto-hoy"
          placeholder="¿Cuánto necesitas? (opcional)"
          accessible-label="Monto aproximado de tu sueño"
          value={monto}
          onfryInput={(e: CustomEvent<{ value: string }>) => setMonto(e.detail.value)}
        />
        <NotaLegal tipo="ganancia" className="flujo__legal" />
      </div>
    </HojaInferior>
  )
}
