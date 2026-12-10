import type { CSSProperties } from 'react'
import { CONFIG, type NivelId } from '../../config/demo.config'
import { estadoNodo, indiceNivel, siguienteNivel } from '../../domain/carrera'
import { dinero } from '../../domain/format'
import { useDemo } from '../../state/store'
import rutaSvg from '../../assets/figma/mi-carrera-camino/ruta.svg?raw'
import { Moneda, Pedestal, type TipoMoneda } from './Monedas'

// Trazo de la ruta, tomado tal cual del asset del Figma; aquí solo se recalcula el degradado
// para que el tramo naranja llegue hasta el nivel actual de cada perfil.
const TRAZO = /\sd="([^"]+)"/.exec(rutaSvg)?.[1] ?? ''
const RUTA = { izquierda: 70.3, arriba: 35.5, ancho: 162.238, alto: 632.766, y1: 4.44168, y2: 624.766 }

/** Lienzo de 312×700 del Figma: esquina superior izquierda de la ficha (68×67) de cada nivel y lado de su nombre. */
const LIENZO = { ancho: 312, alto: 700 }
const FICHA = 68
const NODOS: Record<NivelId, { x: number; y: number; etiqueta: 'izquierda' | 'derecha' }> = {
  consultora: { x: 105, y: 615.2, etiqueta: 'izquierda' },
  cem: { x: 191.15, y: 467.6, etiqueta: 'izquierda' },
  cemSenior: { x: 121.65, y: 294.8, etiqueta: 'derecha' },
  aspirante: { x: 55, y: 156, etiqueta: 'derecha' },
  directora: { x: 119, y: 6.9, etiqueta: 'izquierda' },
}
/** Globo del nodo actual: ancho del Figma y cuánto baja desde la ficha. */
const GLOBO = { ancho: 242, alto: 103, desdeFicha: 58 }

const limitar = (valor: number, min: number, max: number) => Math.min(max, Math.max(min, valor))

/**
 * Ruta serpenteante con los 5 niveles, de abajo hacia arriba, con fichas 3D. Todas son tocables.
 * Del nodo actual cuelga un globo con lo que ganaría en el siguiente nivel y sus requisitos.
 */
export function CaminoCarrera({ onElegir }: { onElegir: (indice: number) => void }) {
  const { perfil } = useDemo()
  const actual = indiceNivel(perfil)
  const siguiente = siguienteNivel(perfil)
  const nodoActual = NODOS[CONFIG.niveles[actual].id]
  const centroActual = nodoActual.x + FICHA / 2
  // Centro de la cara de la ficha actual, en el lienzo.
  const yActual = nodoActual.y + 26

  // Naranja sólido desde un poco antes del nodo actual; gris a partir de 86 px más arriba.
  const paso = (yLienzo: number) => limitar((yLienzo - RUTA.arriba - RUTA.y1) / (RUTA.y2 - RUTA.y1), 0, 1)
  const globoIzquierda = limitar(centroActual - GLOBO.ancho / 2, 0, LIENZO.ancho - GLOBO.ancho)
  const globoArriba = nodoActual.y + GLOBO.desdeFicha
  // Si el nodo actual es el de abajo, el lienzo crece para que el globo no pise la sección siguiente.
  const alto = Math.max(LIENZO.alto, globoArriba + GLOBO.alto + 12)

  return (
    <div className="camino" style={{ width: LIENZO.ancho, height: alto }}>
      <svg
        className="camino__ruta"
        style={{ left: RUTA.izquierda, top: RUTA.arriba }}
        width={RUTA.ancho}
        height={RUTA.alto}
        viewBox={`0 0 ${RUTA.ancho} ${RUTA.alto}`}
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="camino-degradado" x1="0" y1={RUTA.y1} x2="0" y2={RUTA.y2} gradientUnits="userSpaceOnUse">
            <stop offset={paso(yActual - 86)} stopColor="#F2F2F2" />
            <stop offset={paso(yActual - 14)} stopColor="#DC582A" />
          </linearGradient>
        </defs>
        <path d={TRAZO} fill="url(#camino-degradado)" />
      </svg>

      {CONFIG.niveles.map((nivel, i) => {
        const estado = estadoNodo(i, actual)
        const nodo = NODOS[nivel.id]
        const esMeta = nivel.id === 'directora' && estado !== 'actual' && estado !== 'anterior'
        const tipo: TipoMoneda = estado === 'actual' ? 'actual' : estado === 'anterior' ? 'naranja' : 'gris'
        const posicion = nodo.etiqueta === 'izquierda' ? { right: LIENZO.ancho - (nodo.x + FICHA) } : { left: nodo.x }
        return (
          <button
            key={nivel.id}
            className={`nodo nodo--${estado} nodo--etiqueta-${nodo.etiqueta} ${esMeta ? 'nodo--meta' : ''}`}
            style={{ top: nodo.y, ...posicion }}
            onClick={() => onElegir(i)}
            aria-label={estado === 'actual' ? `${nivel.nombre}, estás aquí` : nivel.nombre}
          >
            <span className="nodo__etiqueta">{nivel.nombre}</span>
            {esMeta ? <Pedestal /> : <Moneda tipo={tipo} animada={estado === 'actual'} />}
          </button>
        )
      })}

      {siguiente && siguiente.gananciaReferencial !== null && (
        <div
          className="globo"
          style={{ top: globoArriba, left: globoIzquierda, '--flecha': `${centroActual - globoIzquierda}px` } as CSSProperties}
          role="group"
          aria-label={`Siguiente nivel: ${siguiente.nombre}`}
        >
          <p className="globo__texto">
            Puedes ganar {siguiente.gananciaDesde ? 'desde ' : ''}
            {dinero(siguiente.gananciaReferencial)}*
          </p>
          <button className="globo__boton" onClick={() => onElegir(actual + 1)}>
            Ver requisitos
          </button>
        </div>
      )}
    </div>
  )
}
