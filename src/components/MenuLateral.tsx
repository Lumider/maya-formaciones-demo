import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import type { Perfil } from '../config/demo.config'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import { useCapa } from './Capa'
import bolsa from '../assets/figma/home/bag.svg'
import inicio from '../assets/figma/menu/inicio.svg'
import estrella from '../assets/figma/menu/estrella.svg'
import estrellaLlena from '../assets/figma/menu/estrella-llena.svg'
import directoras from '../assets/figma/menu/directoras.svg'
import grupoPersonal from '../assets/figma/menu/grupo.svg'
import herramientas from '../assets/figma/menu/herramientas.svg'
import cursos from '../assets/figma/menu/cursos.svg'
import incorporacion from '../assets/figma/menu/incorporacion.svg'
import contacto from '../assets/figma/menu/contacto.svg'
import salir from '../assets/figma/menu/salir.svg'
import programas from '../assets/figma/nav/nav-award.svg'
import carrera from '../assets/figma/nav/nav-carrera.svg'

/**
 * Qué pasa al tocar una opción: `ruta` navega a una pantalla de la demo, 'aviso' muestra
 * "Fuera del alcance de esta demo" y 'nada' deja la opción visible pero sin acción.
 */
type Destino = { ruta: string } | 'aviso' | 'nada'

interface Opcion {
  etiqueta: string
  destino: Destino
}
interface Entrada extends Opcion {
  icono: string
  /** Icono del grupo abierto (relleno, como en Maya). */
  iconoAbierto?: string
  /** Nivel 2: con hijos, la entrada es un acordeón y `destino` no se usa. */
  hijos?: Opcion[]
}

const miNegocio = (hijos: string[]): Entrada => ({
  etiqueta: 'Mi Negocio',
  icono: estrella,
  iconoAbierto: estrellaLlena,
  destino: 'nada',
  // "Mi Campaña" lleva a la pantalla Mi Negocio de la demo; el resto queda fuera de alcance.
  hijos: hijos.map((etiqueta) => ({ etiqueta, destino: etiqueta === 'Mi Campaña' ? { ruta: RUTAS.miNegocio } : 'aviso' })),
})
const misDirectoras = (emprendedoras: Destino): Entrada => ({
  etiqueta: 'Mis Directoras',
  icono: directoras,
  destino: 'nada',
  hijos: [
    { etiqueta: 'Cuadrante', destino: 'aviso' },
    { etiqueta: 'Metas', destino: 'aviso' },
    { etiqueta: 'Emprendedoras', destino: emprendedoras },
    { etiqueta: 'PAR+', destino: 'aviso' },
  ],
})
const GRUPO_PERSONAL: Entrada = { etiqueta: 'Mi Grupo Personal', icono: grupoPersonal, destino: 'aviso' }
const RESTO: Entrada[] = [
  { etiqueta: 'Mis Herramientas', icono: herramientas, destino: 'aviso' },
  { etiqueta: 'Mis Cursos', icono: cursos, destino: 'aviso' },
  { etiqueta: 'Incorporación', icono: incorporacion, destino: 'aviso' },
]
const INICIO: Entrada = { etiqueta: 'Inicio', icono: inicio, destino: { ruta: RUTAS.inicio } }
const PROGRAMAS: Entrada = { etiqueta: 'Programas', icono: programas, destino: { ruta: RUTAS.programas } }

const MI_CARRERA: Entrada = { etiqueta: 'Mi carrera', icono: carrera, destino: { ruta: RUTAS.miCarrera } }

/**
 * Estructura del menú por perfil, tomada del menú real de Maya (niveles 1 y 2) más las secciones
 * propias de la demo (Programas y Formaciones o Mi carrera). Sesiones inspeccionadas: Consultora
 * (CNS), Emprendedora (CEM) y Directora (DIR SSE). CES usa el menú de CEM hasta confirmar el suyo.
 * TODO: el menú de Líder es provisional (derivado del de Directora) hasta inspeccionar el real.
 */
function menuDe(perfil: Perfil): Entrada[] {
  if (perfil.grupo === 'lider') return [INICIO, misDirectoras({ ruta: RUTAS.emprendedoras }), GRUPO_PERSONAL, ...RESTO]
  if (perfil.grupo === 'directora') {
    return [
      INICIO,
      miNegocio(['Mi Campaña', 'Historial de Pedidos', 'Reporte de Status de Pedidos', 'Cuadrante A', 'PAR+', 'Reportes']),
      misDirectoras('aviso'),
      GRUPO_PERSONAL,
      ...RESTO,
      PROGRAMAS,
      { etiqueta: 'Formaciones', icono: carrera, destino: { ruta: RUTAS.formaciones } },
    ]
  }
  if (perfil.sigla === 'CNS') {
    return [INICIO, miNegocio(['Mi Campaña', 'Historial de Pedidos', 'Reportes']), ...RESTO, PROGRAMAS, MI_CARRERA]
  }
  return [
    INICIO,
    miNegocio(['Mi Campaña', 'Incorpora y Gana', 'Historial de Pedidos', 'Reportes']),
    GRUPO_PERSONAL,
    ...RESTO,
    PROGRAMAS,
    MI_CARRERA,
  ]
}

const esRuta = (d: Destino, ruta: string) => typeof d === 'object' && d.ruta === ruta

/**
 * Menú lateral, como el de Maya en celular: se abre desde el ícono de la cabecera y entra por la
 * izquierda sobre un fondo oscuro. Reemplaza a la barra inferior. "Realizar Pedido",
 * "Contáctanos" y "Salir" se muestran por estructura, sin acción.
 */
export function MenuLateral({ ruta, onCerrar }: { ruta: string; onCerrar: () => void }) {
  const capa = useCapa()
  const { perfil, registrarHoja, avisar, elegirFiltroEmprendedoras } = useDemo()
  const cerrarRef = useRef<HTMLButtonElement>(null)
  const entradas = menuDe(perfil)
  // Arranca abierto el grupo que contiene la pantalla actual; puede haber varios abiertos a la vez.
  const [abiertos, setAbiertos] = useState<string[]>(() =>
    entradas.filter((e) => e.hijos?.some((h) => esRuta(h.destino, ruta))).map((e) => e.etiqueta),
  )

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

  const elegir = (destino: Destino) => {
    if (destino === 'nada') return
    if (destino === 'aviso') return avisar('Fuera del alcance de esta demo')
    if (destino.ruta === RUTAS.emprendedoras) elegirFiltroEmprendedoras(null)
    navegar(destino.ruta)
    onCerrar()
  }
  const alternar = (etiqueta: string) =>
    setAbiertos((a) => (a.includes(etiqueta) ? a.filter((x) => x !== etiqueta) : [...a, etiqueta]))

  const icono = (url: string) => (
    <span className="menu__icono" style={{ '--icono': `url("${url}")` } as CSSProperties} aria-hidden="true" />
  )

  if (!capa) return null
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
        <div className="menu__pedido">
          <button className="menu__boton-pedido">
            {icono(bolsa)}
            Realizar Pedido
          </button>
        </div>
        <nav className="menu__lista" aria-label="Navegación principal">
          {entradas.map((e) => {
            if (!e.hijos) {
              const activa = esRuta(e.destino, ruta)
              return (
                <button
                  key={e.etiqueta}
                  className={`menu__item ${activa ? 'menu__item--activa' : ''}`}
                  aria-current={activa ? 'page' : undefined}
                  onClick={() => elegir(e.destino)}
                >
                  {icono(e.icono)}
                  {e.etiqueta}
                </button>
              )
            }
            const abierto = abiertos.includes(e.etiqueta)
            return (
              <div key={e.etiqueta} className={`menu__grupo ${abierto ? 'menu__grupo--abierto' : ''}`}>
                <button className="menu__item" aria-expanded={abierto} onClick={() => alternar(e.etiqueta)}>
                  {icono(abierto ? (e.iconoAbierto ?? e.icono) : e.icono)}
                  {e.etiqueta}
                  <svg className="menu__chevron" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 7l7 7 7-7" />
                  </svg>
                </button>
                {abierto &&
                  e.hijos.map((h) => {
                    const activa = esRuta(h.destino, ruta)
                    return (
                      <button
                        key={h.etiqueta}
                        className={`menu__item menu__item--hijo ${activa ? 'menu__item--activa' : ''}`}
                        aria-current={activa ? 'page' : undefined}
                        onClick={() => elegir(h.destino)}
                      >
                        {h.etiqueta}
                      </button>
                    )
                  })}
              </div>
            )
          })}
          <button className="menu__item">
            {icono(contacto)}
            Contáctanos
          </button>
        </nav>
        <div className="menu__pie">
          <button className="menu__item">
            {icono(salir)}
            Salir
          </button>
        </div>
      </aside>
    </>,
    capa,
  )
}
