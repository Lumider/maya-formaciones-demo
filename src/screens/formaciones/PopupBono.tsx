import { FilaEstado } from '../../components/FilaEstado'
import { HojaInferior } from '../../components/HojaInferior'
import { CONFIG } from '../../config/demo.config'
import { type CandidataEvaluada } from '../../domain/formaciones'
import { conMontos, dinero } from '../../domain/format'
import { useDemo } from '../../state/store'

interface Props {
  candidatas: CandidataEvaluada[]
  onCerrar: () => void
  onVerListas: () => void
}

/** Popup · Bono de formación (Figma 2101:16202): el bono, "Mi Carrera" y a qué ascenso lleva formar. */
export function PopupBono({ candidatas, onCerrar, onVerListas }: Props) {
  const { sigla } = useDemo()
  const ascenso = CONFIG.ascensos[sigla]
  const listas = candidatas.filter((c) => c.potencial === 'alto').length

  const tienes =
    listas === 0
      ? 'Aún no tienes Emprendedoras listas para formarse'
      : listas === 1
        ? 'Tienes 1 Emprendedora lista para formarse'
        : `Tienes ${listas} Emprendedoras listas para formarse`

  return (
    <HojaInferior
      etiqueta="Bono de formación"
      className="hoja--bono"
      conCerrar
      onCerrar={onCerrar}
      cabecera={
        <div className="bono__cabecera">
          <span className="bono__etiqueta">Bono de formación</span>
          <p>Forma a una nueva Directora y gana</p>
          <p className="bono__monto">+{dinero(CONFIG.bonoFormacion)}*</p>
          <p className="bono__nota">{conMontos(CONFIG.bonoFormacionNota)}</p>
        </div>
      }
    >
      <div className="bono">
        <div>
          <h2 className="bono__titulo">Mi Carrera</h2>
          <p className="bono__texto">
            Si formas, tú también creces. {tienes}
            {ascenso ? ` y ${ascenso.aUnPaso}.` : '.'}
          </p>
        </div>

        {ascenso && (
          <div className="ascenso">
            <p className="ascenso__paso">
              <span className="ascenso__nivel">{ascenso.desde}</span>
              <fry-icon name="arrow-right-outline" size="16" />
              <span className="ascenso__nivel ascenso__nivel--destino">{ascenso.hacia}</span>
            </p>
            <ul className="ascenso__filas">
              <FilaEstado ok>Hoy eres: {ascenso.desde}</FilaEstado>
              <FilaEstado ok={false}>Te falta: {ascenso.falta}</FilaEstado>
            </ul>
            <p className="ascenso__gana">{ascenso.alFormar}</p>
          </div>
        )}

        <fry-button hierarchy="secondary" full-width text="Ver mis potenciales formaciones" onfryClick={onVerListas} />
      </div>
    </HojaInferior>
  )
}
