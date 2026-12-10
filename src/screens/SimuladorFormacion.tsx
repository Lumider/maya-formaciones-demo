import { useEffect, useState } from 'react'
import { EtiquetaPotencial } from '../components/EtiquetaPotencial'
import { NotaLegal } from '../components/NotaLegal'
import { CONFIG, type NivelId } from '../config/demo.config'
import { candidatasDe } from '../domain/formaciones'
import { dinero } from '../domain/format'
import { primerNombre, type Potencial } from '../domain/potencial'
import { etiquetaCampana, siglaDeNivel, simularPlan } from '../domain/simulador'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import { PasoUno } from './simulador/PasoUno'
import { PlanDetalle } from './simulador/PlanDetalle'

/** La candidata a la que la Directora simula. */
interface Caso {
  nombre: string
  nivel: NivelId
  nombreNivel: string
  potencial: Potencial
  /** Activas que Maya ya registra de ella. */
  activas: number
  rutaVolver: string
  /** Chat simulado en el que se comparte el plan. */
  chat: { id: string; ruta: string; con: string }
}

function useCaso(id: string): Caso | null {
  const { sigla, perfil } = useDemo()
  if (perfil.grupo !== 'directora') return null
  const c = candidatasDe(sigla).find((x) => x.id === id)
  if (!c) return null
  return {
    nombre: c.nombre,
    nivel: c.nivel,
    nombreNivel: c.nombreNivel,
    potencial: c.potencial,
    activas: c.activas,
    rutaVolver: RUTAS.formaciones,
    chat: { id: `candidata:${c.id}`, ruta: RUTAS.chatCandidata + c.id, con: primerNombre(c.nombre) },
  }
}

/**
 * Simulador de formación, para Directoras Junior en adelante: cuándo llegaría la candidata
 * a Directora y qué le toca a quien la acompaña en cada etapa. Mismas pantallas que el
 * simulador de la Emprendedora, en tercera persona.
 */
export function SimuladorFormacion({ id }: { id: string }) {
  const { sesion, dejarBorrador, sonar } = useDemo()
  const caso = useCaso(id)
  const [activas, setActivas] = useState<number | null>(null)
  const [campanas, setCampanas] = useState<number | null>(null)

  useEffect(() => {
    if (!caso) navegar(RUTAS.inicio, { reemplazar: true })
  }, [caso])
  if (!caso) return null

  const corto = primerNombre(caso.nombre)
  const sigla = siglaDeNivel(caso.nivel)

  if (activas === null || campanas === null) {
    return (
      <PasoUno
        sigla={sigla}
        activasInicial={activas ?? caso.activas}
        campanasInicial={campanas}
        encabezado={
          <div className="candidata">
            <div>
              <span>{caso.nombreNivel}</span>
              <b>{caso.nombre}</b>
            </div>
            <EtiquetaPotencial potencial={caso.potencial} />
          </div>
        }
        textos={{
          activas: `¿Cuántas activas tiene ${corto} hoy?`,
          ayudaActivas: 'Son las consultoras de su grupo que pasaron pedido esta campaña. Maya ya trae su dato; corrígelo si cambió.',
          resumenActivas: (n) => `${corto} tiene ${n} ${n === 1 ? 'activa' : 'activas'} hoy.`,
          campanas: '¿En cuántas campañas quieres formarla?',
          alerta: (n, nuevas) => `Con ${n} campañas tendría que sumar unas ${nuevas} activas nuevas por campaña. Puedes seguir si quieres.`,
          boton: 'Ver su plan',
        }}
        sonar={sonar}
        onSalir={() => navegar(caso.rutaVolver)}
        onListo={(a, c) => {
          sonar('logro')
          setActivas(a)
          setCampanas(c)
        }}
      />
    )
  }

  const plan = simularPlan(sigla, activas, null, campanas)
  const llegada = etiquetaCampana(plan.llegada)

  // El mensaje va a la candidata. Nunca menciona el bono.
  const compartir = () => {
    sonar('enviar')
    dejarBorrador({
      chat: caso.chat.id,
      texto: `Hola ${corto} 👋 Soy ${sesion?.nombre ?? ''}. Te armé tu plan de formación en Maya: serías Directora en ${llegada}. Léelo con calma y dime cuándo podemos conversar: ${CONFIG.urls.linkMiCarrera}`,
    })
    navegar(caso.chat.ruta)
  }

  return (
    <PlanDetalle
      plan={plan}
      nivelHoy={caso.nombreNivel}
      candidata={corto}
      sonar={sonar}
      extraEtapa={(e) => {
        const voces = CONFIG.simulador.acompanamiento[e.nivel.id]
        return (
          voces && (
            <div className="etapa__voces">
              <p className="etapa__voz">
                <b>Ella</b>
                {voces.ella}
              </p>
              <p className="etapa__voz etapa__voz--tu">
                <b>Tú</b>
                {voces.tu}
              </p>
            </div>
          )
        )
      }}
      metaExtra={
        <p>
          Recibes tu bono de formación de <b>{dinero(CONFIG.bonoFormacion)}*</b> y ganas una nueva Directora hija.
        </p>
      }
      acciones={
        <>
          <fry-button hierarchy="primary" full-width icon-left="whatsapp-outline" text={`Compartir este plan con ${caso.chat.con}`} onfryClick={compartir} />
          <fry-button hierarchy="secondary" full-width text="Proyectar de nuevo" onfryClick={() => setCampanas(null)} />
        </>
      }
      notas={
        <>
          <p className="plan-nota">
            <b>Crecimiento paralelo:</b> cuando {corto} ascienda, sus activas salen de tu Grupo Personal. Planifica incorporar en
            paralelo para que tu grupo no baje.
          </p>
          <NotaLegal tipo="simulador" />
          <NotaLegal tipo="bono" />
        </>
      }
      onRegresar={() => setCampanas(null)}
    />
  )
}
