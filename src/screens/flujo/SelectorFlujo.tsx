import { HojaInferior } from '../../components/HojaInferior'
import { CONFIG } from '../../config/demo.config'
import { useDemo } from '../../state/store'

interface Props {
  onCerrar: () => void
  onGuiado: () => void
  onDirecto: () => void
}

/**
 * Selector de variante para las entrevistas: al tocar "Ver cómo se gana" se elige
 * entre el flujo guiado (beneficios → sueño → confirmación) y el directo (hoy → plan).
 */
export function SelectorFlujo({ onCerrar, onGuiado, onDirecto }: Props) {
  const { sonar } = useDemo()
  const { titulo, opciones } = CONFIG.selectorFlujo

  const opcion = (texto: typeof opciones.guiado, alElegir: () => void) => (
    <button
      className="selector-flujo__opcion"
      onClick={() => {
        sonar('abrir')
        alElegir()
      }}
    >
      <span className="selector-flujo__texto">
        <b>{texto.titulo}</b>
        <span>{texto.detalle}</span>
      </span>
      <fry-icon name="arrow-right-outline" size="20" />
    </button>
  )

  return (
    <HojaInferior etiqueta="Ver cómo se gana" className="hoja--flujo" conCerrar onCerrar={onCerrar}>
      <div className="flujo__cabecera flujo__cabecera--con-x">
        <h2 className="flujo__titulo">{titulo}</h2>
      </div>
      <div className="selector-flujo">
        {opcion(opciones.guiado, onGuiado)}
        {opcion(opciones.directo, onDirecto)}
      </div>
    </HojaInferior>
  )
}
