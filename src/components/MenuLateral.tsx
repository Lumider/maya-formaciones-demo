import { useEffect, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import { useCapa } from './Capa'
import inicio from '../assets/figma/nav/nav-house.svg'
import negocio from '../assets/figma/nav/nav-briefcase.svg'
import grupos from '../assets/figma/nav/nav-users.svg'
import programas from '../assets/figma/nav/nav-award.svg'
import carrera from '../assets/figma/nav/nav-carrera.svg'

interface Item {
  etiqueta: string
  ruta: string
  icono: string
}

/**
 * Menú lateral, como el de Maya en celular: se abre desde el ícono de la cabecera, entra por la
 * izquierda sobre un fondo oscuro y lleva la tarjeta de la usuaria y las secciones de la demo.
 * Reemplaza a la barra inferior. La Líder solo tiene "Inicio"; la quinta opción depende del
 * perfil: "Mi carrera" o "Formaciones".
 */
export function MenuLateral({ ruta, onCerrar }: { ruta: string; onCerrar: () => void }) {
  const capa = useCapa()
  const { sesion, perfil, registrarHoja } = useDemo()
  const cerrarRef = useRef<HTMLButtonElement>(null)

  // Con el menú abierto, el panel "Ver como" se oculta (igual que con una hoja).
  useEffect(() => {
    registrarHoja(1)
    return () => registrarHoja(-1)
  }, [registrarHoja])

  useEffect(() => {
    cerrarRef.current?.focus()
    const alPulsar = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPulsar)
    return () => window.removeEventListener('keydown', alPulsar)
  }, [onCerrar])

  const items: Item[] =
    perfil.grupo === 'lider'
      ? [{ etiqueta: 'Inicio', ruta: RUTAS.inicio, icono: inicio }]
      : [
          { etiqueta: 'Inicio', ruta: RUTAS.inicio, icono: inicio },
          { etiqueta: 'Mi Negocio', ruta: RUTAS.miNegocio, icono: negocio },
          { etiqueta: 'Mis Grupos', ruta: RUTAS.misGrupos, icono: grupos },
          { etiqueta: 'Programas', ruta: RUTAS.programas, icono: programas },
          perfil.grupo === 'directora'
            ? { etiqueta: 'Formaciones', ruta: RUTAS.formaciones, icono: carrera }
            : { etiqueta: 'Mi carrera', ruta: RUTAS.miCarrera, icono: carrera },
        ]

  const ir = (destino: string) => {
    navegar(destino)
    onCerrar()
  }

  if (!capa) return null
  const nombre = sesion?.nombre.trim() ?? ''
  return createPortal(
    <>
      <div className="menu-fondo" onClick={onCerrar} />
      <aside className="menu" role="dialog" aria-modal="true" aria-label="Menú">
        <div className="menu__barra">
          <button ref={cerrarRef} className="menu__cerrar" onClick={onCerrar} aria-label="Cerrar menú">
            <svg viewBox="0 0 32 32" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M7 7l18 18M25 7L7 25" />
            </svg>
          </button>
        </div>
        <div className="menu__usuaria">
          <span className="menu__avatar" aria-hidden="true">
            {nombre.charAt(0).toUpperCase()}
          </span>
          <div className="menu__datos">
            <b className="menu__nombre">{nombre}</b>
            <span className="menu__rol">{perfil.sigla}</span>
          </div>
        </div>
        <nav className="menu__lista" aria-label="Navegación principal">
          {items.map((item) => {
            const activa = item.ruta === ruta
            return (
              <button
                key={item.ruta}
                className={`menu__item ${activa ? 'menu__item--activa' : ''}`}
                aria-current={activa ? 'page' : undefined}
                onClick={() => ir(item.ruta)}
              >
                <span className="menu__icono" style={{ '--icono': `url("${item.icono}")` } as CSSProperties} aria-hidden="true" />
                {item.etiqueta}
              </button>
            )
          })}
        </nav>
      </aside>
    </>,
    capa,
  )
}
