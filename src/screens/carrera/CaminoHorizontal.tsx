import { CONFIG } from '../../config/demo.config'
import { estadoNodo, indiceNivel } from '../../domain/carrera'
import { useDemo } from '../../state/store'
import { Moneda, Pedestal, type TipoMoneda } from './Monedas'

/**
 * Versión horizontal y compacta del camino de Mi carrera, con las mismas fichas 3D:
 * los cinco niveles en fila, la ruta naranja hasta el nivel actual y gris después.
 */
export function CaminoHorizontal() {
  const { perfil } = useDemo()
  const actual = indiceNivel(perfil)
  return (
    <div className="camino-h" aria-label="Tu posición en la carrera">
      {CONFIG.niveles.map((nivel, i) => {
        const estado = estadoNodo(i, actual)
        const esMeta = nivel.id === 'directora' && estado !== 'actual' && estado !== 'anterior'
        const tipo: TipoMoneda = estado === 'actual' ? 'actual' : estado === 'anterior' ? 'naranja' : 'gris'
        return (
          <span key={nivel.id} className={`camino-h__nodo camino-h__nodo--${estado} ${esMeta ? 'camino-h__nodo--meta' : ''}`}>
            <span className="camino-h__ficha">{esMeta ? <Pedestal /> : <Moneda tipo={tipo} animada={estado === 'actual'} />}</span>
            <small>{nivel.corto}</small>
          </span>
        )
      })}
    </div>
  )
}
