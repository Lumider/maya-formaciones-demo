import type { CSSProperties } from 'react'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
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
 * Barra inferior: fondo verde oscuro sólido (Figma) con esquinas superiores redondeadas, iconos
 * tintados por CSS y la pestaña activa resaltada con una píldora menta sobre el icono. La quinta
 * pestaña depende del perfil: "Mi carrera" o "Formaciones".
 */
export function NavInferior({ ruta }: { ruta: string }) {
  const { perfil } = useDemo()
  const quinta =
    perfil.grupo === 'directora'
      ? { etiqueta: 'Formaciones', ruta: RUTAS.formaciones }
      : { etiqueta: 'Mi carrera', ruta: RUTAS.miCarrera }
  const items: Item[] = [
    { etiqueta: 'Inicio', ruta: RUTAS.inicio, icono: inicio },
    { etiqueta: 'Mi Negocio', ruta: RUTAS.miNegocio, icono: negocio },
    { etiqueta: 'Mis Grupos', ruta: RUTAS.misGrupos, icono: grupos },
    { etiqueta: 'Programas', ruta: RUTAS.programas, icono: programas },
    { ...quinta, icono: carrera },
  ]
  return (
    <nav className="nav" aria-label="Navegación principal">
      {items.map((item) => {
        const activa = item.ruta === ruta
        return (
          <button
            key={item.ruta}
            className={`nav__item ${activa ? 'nav__item--activa' : ''}`}
            aria-current={activa ? 'page' : undefined}
            onClick={() => navegar(item.ruta)}
          >
            <span className="nav__icono" style={{ '--icono': `url("${item.icono}")` } as CSSProperties} aria-hidden="true" />
            {item.etiqueta}
          </button>
        )
      })}
    </nav>
  )
}
