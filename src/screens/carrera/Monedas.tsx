import { useId } from 'react'
import trofeo3d from '../../assets/figma/mi-carrera-camino/trofeo-3d.png'

/**
 * Fichas 3D del camino de carrera, tomadas del Figma (Component 1/2 y Frame 2055248405).
 * Van como SVG inline para poder animar la cara: el prototipo alterna cada 300 ms entre la
 * ficha en reposo y la ficha "hundida" (cara 8 px más abajo, canto a la mitad).
 */
export type TipoMoneda = 'naranja' | 'actual' | 'gris'

const ESTRELLA =
  'M32.511 14.2181C33.118 12.9389 34.9384 12.9389 35.5455 14.2181L38.3286 20.0825C38.5786 20.6091 39.0838 20.9685 39.6633 21.0319L45.8458 21.7081C47.2728 21.8642 47.859 23.6227 46.811 24.6037L42.2732 28.8519C41.8463 29.2516 41.658 29.8446 41.7762 30.4174L43.045 36.5661C43.3327 37.9603 41.864 39.0578 40.6085 38.3867L34.8199 35.2928C34.3252 35.0284 33.7312 35.0284 33.2366 35.2928L27.448 38.3867C26.1925 39.0578 24.7238 37.9603 25.0115 36.5661L26.2803 30.4174C26.3985 29.8446 26.2102 29.2516 25.7833 28.8519L21.2455 24.6037C20.1975 23.6227 20.7837 21.8642 22.2106 21.7081L28.3932 21.0319C28.9727 20.9685 29.4779 20.6091 29.7279 20.0825L32.511 14.2181Z'

const CARAS: Record<TipoMoneda, { fondo: string; borde: string; grosor: number; estrella: string }> = {
  naranja: { fondo: '#DC582A', borde: '#EC7E58', grosor: 2, estrella: '#FFFFFD' },
  actual: { fondo: '#FFFFFF', borde: '#D76036', grosor: 2.67, estrella: '#DC582A' },
  gris: { fondo: '#FFFFFF', borde: '#E6E8EC', grosor: 2.67, estrella: '#E6E8EC' },
}

export function Moneda({ tipo, animada = false }: { tipo: TipoMoneda; animada?: boolean }) {
  const id = useId()
  const cara = CARAS[tipo]
  const gris = tipo === 'gris'
  return (
    <svg className={`moneda ${animada ? 'moneda--animada' : ''}`} width="68" height="67" viewBox="0 0 68 67" fill="none" aria-hidden="true">
      {!gris && (
        <defs>
          <linearGradient id={`${id}-canto`} x1="68" y1="33" x2="0" y2="33" gradientUnits="userSpaceOnUse">
            <stop stopColor="#B14621" />
            <stop offset="0.538462" stopColor="#DC582A" />
            <stop offset="1" stopColor="#B14621" />
          </linearGradient>
        </defs>
      )}
      <ellipse cx="34" cy="41" rx="34" ry="26" fill={gris ? '#E6E8EC' : `url(#${id}-canto)`} />
      <rect className="moneda__canto" y="25" width="68" height="16" fill={gris ? '#E6E8EC' : `url(#${id}-canto)`} />
      <g className="moneda__cara">
        <ellipse cx="34" cy="26" rx="34" ry="26" fill={cara.fondo} />
        <ellipse cx="34" cy="26" rx={34 - cara.grosor / 2} ry={26 - cara.grosor / 2} stroke={cara.borde} strokeWidth={cara.grosor} />
        <path d={ESTRELLA} fill={cara.estrella} />
      </g>
    </svg>
  )
}

/** Pedestal dorado con el trofeo 3D de Directora (Component 3 del Figma). */
export function Pedestal({ animado = false }: { animado?: boolean }) {
  const id = useId()
  return (
    <span className={`pedestal ${animado ? 'pedestal--animado' : ''}`} aria-hidden="true">
      <svg width="68" height="67" viewBox="0 0 68 67" fill="none">
        <defs>
          <linearGradient id={`${id}-oro`} x1="68" y1="33" x2="0" y2="33" gradientUnits="userSpaceOnUse">
            <stop stopColor="#BF8A2E" />
            <stop offset="0.466346" stopColor="#91631C" />
            <stop offset="1" stopColor="#BF8A2E" />
          </linearGradient>
        </defs>
        <ellipse cx="34" cy="41" rx="34" ry="26" fill={`url(#${id}-oro)`} />
        <rect className="moneda__canto" y="25" width="68" height="16" fill={`url(#${id}-oro)`} />
        <g className="moneda__cara">
          <ellipse cx="34" cy="26" rx="34" ry="26" fill="#F5E9D6" />
          <ellipse cx="34" cy="26" rx="32.7" ry="24.7" stroke="#CA973D" strokeWidth="2.6" />
        </g>
      </svg>
      <img className="pedestal__trofeo" src={trofeo3d} alt="" />
    </span>
  )
}
