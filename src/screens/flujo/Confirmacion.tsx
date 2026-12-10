import { HojaInferior } from '../../components/HojaInferior'
import { NotaLegal } from '../../components/NotaLegal'
import { CONFIG } from '../../config/demo.config'
import { campanasParaElSueno } from '../../domain/carrera'
import { dinero, dineroLocal } from '../../domain/format'
import { useDemo } from '../../state/store'
import trofeo from '../../assets/figma/mi-carrera-sin/award.png'

interface Props {
  onSalir: () => void
  /** Abre el simulador precargado: el "cómo" del plan. */
  onSimular: () => void
}

/**
 * Modal 3 · Confirmación. Devuelve las palabras de la Emprendedora (sueño, meta, campaña),
 * tiende el puente desde SU ganancia actual y convierte el "cómo" en acción: simular su plan.
 * Tocar "Simular mi plan" es la señal de intención que captura esta vista.
 */
export function Confirmacion({ onSalir, onSimular }: Props) {
  const { sesion, perfil, mio, directoraMadre } = useDemo()
  const sueno = mio.sueno
  if (!sueno) return null

  const campanas = campanasParaElSueno(sueno.monto)
  const enCampanas =
    campanas === null ? null : campanas === 1 ? 'en 1 campaña de ganancia' : `en unas ${campanas} campañas de ganancia`

  return (
    <HojaInferior
      etiqueta="Tu sueño ya tiene un camino"
      className="hoja--flujo"
      onCerrar={onSalir}
      pie={
        <>
          <fry-button hierarchy="secondary" full-width text="Más adelante" onfryClick={onSalir} />
          <fry-button hierarchy="primary" full-width text="Simular mi plan" onfryClick={onSimular} />
        </>
      }
    >
      <section className="sueno-card sueno-card--hoja">
        <img className="sueno-card__trofeo" src={trofeo} alt="" />
        <div className="sueno-card__texto">
          <span className="sueno-card__etiqueta">Tu sueño</span>
          <b>{sueno.texto}</b>
          <span>
            {sueno.monto !== null && `Meta: ${dineroLocal(sueno.monto)} · `}registrado en C{CONFIG.campana.actual}
          </span>
        </div>
      </section>

      <div className="flujo__cabecera flujo__cabecera--tras-sueno">
        <h2 className="flujo__titulo">
          {sesion?.nombre ? `${sesion.nombre}, tu` : '¡Tu'} sueño ya tiene un camino{sesion?.nombre ? '' : '!'}
        </h2>
        <p className="flujo__apoyo">
          Hoy ganas <b>{dinero(perfil.gananciaActual ?? 0)}</b> por campaña. Como Directora ganarías desde{' '}
          <b>{dinero(CONFIG.gananciaDirectora)}*</b>
          {enCampanas ? (
            <>
              : tu meta saldría <b>{enCampanas}</b>.
            </>
          ) : (
            '.'
          )}
        </p>
      </div>

      <div className="confirmacion__como">
        <b>¿Y cómo se llega?</b>
        <p>Arma tu plan y ve qué venta de grupo y cuántas activas necesitas, campaña a campaña, para tu meta.</p>
      </div>

      <div className="confirmacion__aviso">
        <fry-icon name="info-outline" />
        Tu Directora {directoraMadre} ya puede ver tu sueño para acompañarte.
      </div>

      <p className="confirmacion__micro">Simular no te compromete a nada. Puedes ajustarlo cuando quieras.</p>
      <NotaLegal tipo="ganancia" className="confirmacion__legal" />
    </HojaInferior>
  )
}
