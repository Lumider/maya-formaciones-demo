import { useState } from 'react'
import { NotaLegal } from '../components/NotaLegal'
import { CONFIG } from '../config/demo.config'
import { indiceNivel } from '../domain/carrera'
import { etiquetaCampana, partidaDePerfil, simularPlan, type NivelEligeCrecer } from '../domain/simulador'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import { HojaNivel } from './carrera/HojaNivel'
import { HojaCompartir } from './simulador/HojaCompartir'
import { PasoUno } from './simulador/PasoUno'
import { PlanDetalle } from './simulador/PlanDetalle'

/**
 * Simulador de carrera para Emprendedoras (CNS, CEM, CEM Senior): en cuántas campañas llega a
 * Directora y qué le toca cada campaña. Dos pantallas: las preguntas y el plan. El plan que
 * guarda o comparte queda en su perfil, así al volver lo encuentra armado.
 */
export function Simulador() {
  const { sigla, perfil, mio, sesion, directoraMadre, sonar, dejarBorrador, guardarPlan, aceptarPlan } = useDemo()
  const guardado = mio.plan
  const [activas, setActivas] = useState<number | null>(guardado?.activas ?? null)
  const [campanas, setCampanas] = useState<number | null>(guardado?.campanas ?? null)
  const [nivel, setNivel] = useState<NivelEligeCrecer | null>(guardado?.nivelEligeCrecer ?? null)
  // Lo que Maya ya sabe de ella: con eso el simulador confirma en vez de preguntar.
  const partida = partidaDePerfil(perfil)
  const [hoja, setHoja] = useState<'compartir' | null>(null)
  const [nivelAbierto, setNivelAbierto] = useState<number | null>(null)

  const nivelActual = CONFIG.niveles[indiceNivel(perfil)]
  const sueno = mio.sueno
  const hablarConDirectora = () => {
    sonar('toque')
    navegar(RUTAS.chatDirectora)
  }

  if (activas === null || campanas === null) {
    return (
      <PasoUno
        sigla={sigla}
        activasInicial={activas ?? perfil.campana.activasGrupo}
        campanasInicial={campanas}
        partida={partida}
        nivelInicial={nivel}
        textos={{
          activas: partida ? 'Así estás hoy' : '¿Cuántas activas tienes hoy en tu grupo?',
          ayudaActivas: partida
            ? 'Maya ya trae tus datos. Revísalos y, si algo cambió, corrígelo.'
            : 'Son las consultoras de tu grupo que pasaron pedido esta campaña.',
          resumenActivas: (n) => `Hoy tienes ${n} ${n === 1 ? 'activa' : 'activas'} en tu grupo.`,
          campanas: '¿En cuántas campañas quieres llegar a Directora?',
          alerta: (n, nuevas) => `Con ${n} campañas tendrías que sumar unas ${nuevas} activas nuevas por campaña. Puedes seguir si quieres.`,
          boton: 'Ver mi plan',
        }}
        sonar={sonar}
        onSalir={() => navegar(RUTAS.miCampana)}
        onListo={(a, c, n) => {
          // Ver el plan armado es el logro del simulador: se celebra.
          sonar('logro')
          setActivas(a)
          setCampanas(c)
          setNivel(n)
        }}
      />
    )
  }

  const plan = simularPlan(sigla, activas, sueno?.monto ?? null, campanas, { partida, nivelEligeCrecer: nivel })
  // El plan guardado solo cuenta como "este" plan si se armó con los mismos datos.
  const esElGuardado =
    guardado !== null && guardado.activas === activas && guardado.campanas === campanas && (guardado.nivelEligeCrecer ?? null) === nivel
  const compartido = esElGuardado && guardado.compartido
  const llegada = etiquetaCampana(plan.llegada)

  // Compartir el plan es lo que lo guarda (y registra la intención de ser Directora);
  // el mensaje a la Directora se deja listo en el chat simulado.
  const enviar = (texto: string) => {
    sonar('enviar')
    guardarPlan({ activas, campanas, nivelEligeCrecer: nivel ?? undefined, guardado: true, compartido: true })
    aceptarPlan()
    dejarBorrador({ chat: 'directora', texto })
    navegar(RUTAS.chatDirectora)
  }

  return (
    <>
      <PlanDetalle
        plan={plan}
        nivelHoy={nivelActual.nombre}
        sueno={sueno}
        sonar={sonar}
        aviso={
          compartido ? (
            <div className="plan-aviso" role="status">
              <fry-icon name="check-circle-filled" size="20" />
              Compartiste tu plan con {directoraMadre}.
            </div>
          ) : undefined
        }
        acciones={
          <>
            <fry-button
              hierarchy="primary"
              full-width
              icon-left="whatsapp-outline"
              text={compartido ? 'Compartir de nuevo' : 'Compartir con mi Directora'}
              onfryClick={() => {
                sonar('abrir')
                setHoja('compartir')
              }}
            />
            <fry-button hierarchy="secondary" full-width text="Proyectar de nuevo" onfryClick={() => setCampanas(null)} />
          </>
        }
        notas={<NotaLegal tipo="simulador" />}
        onVerNivel={setNivelAbierto}
        onRegresar={() => setCampanas(null)}
      />

      {hoja === 'compartir' && (
        <HojaCompartir
          directora={directoraMadre}
          mensaje={`Hola ${directoraMadre}, soy ${sesion?.nombre ?? ''}. Armé mi plan en Maya y quiero ser Directora en ${llegada}. ¿Me ayudas a empezar? Dime cuándo podemos conversar.`}
          onCerrar={() => setHoja(null)}
          onEnviar={enviar}
        />
      )}
      {nivelAbierto !== null && (
        <HojaNivel indice={nivelAbierto} onCambiar={setNivelAbierto} onCerrar={() => setNivelAbierto(null)} onHablar={hablarConDirectora} />
      )}
    </>
  )
}
