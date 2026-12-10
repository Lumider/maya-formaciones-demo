import { HojaInferior } from '../../components/HojaInferior'
import { NotaLegal } from '../../components/NotaLegal'
import { CONFIG } from '../../config/demo.config'
import { campanasParaElSueno, indiceNivel } from '../../domain/carrera'
import { conMontos, dineroLocal } from '../../domain/format'
import { useDemo } from '../../state/store'
import trofeo from '../../assets/figma/mi-carrera-sin/award.png'

interface Props {
  onGuardar: () => void
  onQuiero: () => void
}

/** Flujo directo · Pantalla 2: el plan campaña a campaña y el compromiso al final. */
export function FlujoDosPlan({ onGuardar, onQuiero }: Props) {
  const { perfil, mio, directoraMadre } = useDemo()
  const { plan } = CONFIG.flujoDos
  const sueno = mio.sueno
  const actual = indiceNivel(perfil)
  const pendientes = CONFIG.niveles.slice(actual + 1)
  const campanas = campanasParaElSueno(sueno?.monto ?? null)

  return (
    <HojaInferior
      etiqueta="Tu plan hacia Directora"
      className="hoja--flujo"
      conCerrar
      onCerrar={onGuardar}
      pie={
        <>
          <fry-button hierarchy="secondary" full-width text="Guardar para después" onfryClick={onGuardar} />
          <fry-button hierarchy="primary" full-width text="Quiero recorrerlo" onfryClick={onQuiero} />
        </>
      }
    >
      {sueno && (
        <section className="sueno-card sueno-card--hoja sueno-card--con-x">
          <img className="sueno-card__trofeo" src={trofeo} alt="" />
          <div className="sueno-card__texto">
            <span className="sueno-card__etiqueta">Tu sueño</span>
            <b>{sueno.texto}</b>
            {sueno.monto !== null && <span>Meta: {dineroLocal(sueno.monto)}</span>}
            {campanas !== null && (
              <span className="sueno-card__apoyo">
                Como Directora, saldría en {campanas === 1 ? '1 campaña' : `unas ${campanas} campañas`} de ganancia.
              </span>
            )}
          </div>
        </section>
      )}

      <div className={`flujo__cabecera ${sueno ? 'flujo__cabecera--tras-sueno' : 'flujo__cabecera--con-x'}`}>
        <h2 className="flujo__titulo">Tu plan hacia Directora</h2>
        <p className="flujo__apoyo">Desde donde estás hoy, paso a paso:</p>
      </div>

      <ol className="plan__etapas">
        <li className="plan__etapa plan__etapa--actual">
          <span className="plan__etiqueta-paso">Hoy</span>
          <span>
            <b>{CONFIG.niveles[actual].nombre} — estás aquí</b>
            {perfil.avance && <p className="plan__falta">{conMontos(perfil.avance.texto)}</p>}
          </span>
        </li>
        {pendientes.map((nivel, i) => (
          <li className="plan__etapa" key={nivel.id}>
            <span className="plan__etiqueta-paso">Paso {i + 1}</span>
            <span>
              <b>{nivel.nombre}</b>
              {nivel.resumenPlan && <p>{conMontos(nivel.resumenPlan)}</p>}
            </span>
          </li>
        ))}
      </ol>

      <div className="plan__acompanamiento">
        <fry-icon name="info-outline" />
        <span>
          Tu Directora <b>{directoraMadre}</b> {plan.acompanamiento}
        </span>
      </div>

      <div className="flujo__pregunta">
        <p className="flujo__apoyo">{plan.microcopy}</p>
        <NotaLegal tipo="ganancia" className="flujo__legal" />
      </div>
    </HojaInferior>
  )
}
