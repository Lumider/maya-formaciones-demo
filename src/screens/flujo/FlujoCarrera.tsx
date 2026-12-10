import { CONFIG } from '../../config/demo.config'
import { navegar, RUTAS } from '../../state/router'
import { useDemo } from '../../state/store'
import { Beneficios } from './Beneficios'
import { Confirmacion } from './Confirmacion'
import { FlujoDosHoy } from './FlujoDosHoy'
import { FlujoDosPlan } from './FlujoDosPlan'
import { SelectorFlujo } from './SelectorFlujo'
import { SuenoForm } from './SuenoForm'

/**
 * Flujo de Mi carrera (solo Emprendedoras), en hojas inferiores sobre la pantalla de origen.
 * "Ver cómo se gana" abre un selector con dos variantes, para compararlas en entrevistas:
 * - Guiado: Beneficios → Sueño → Confirmación.
 * - Directo (2 pantallas): Tu hoy (brecha + sueño) → Tu plan (compromiso al final).
 */
export function FlujoCarrera() {
  const { flujo, perfil, abrirFlujo, cerrarFlujo, aceptarPlan, sonar, avisar } = useDemo()
  if (!flujo || perfil.grupo !== 'emprendedora') return null

  const irAMiCarrera = () => {
    cerrarFlujo()
    navegar(RUTAS.miCarrera)
  }

  switch (flujo.paso) {
    case 'selector':
      return (
        <SelectorFlujo
          onCerrar={cerrarFlujo}
          onGuiado={() => abrirFlujo('beneficios')}
          onDirecto={() => abrirFlujo('hoy')}
        />
      )
    case 'beneficios':
      // "Más adelante" no guarda nada: el banner de Mi carrera queda como invitación.
      return <Beneficios onMasAdelante={irAMiCarrera} onQuiero={() => {
            sonar('avance')
            abrirFlujo('sueno')
          }} />
    case 'sueno':
      return (
        <SuenoForm
          editando={flujo.editando}
          onCerrar={irAMiCarrera}
          onAtras={() => (flujo.editando ? irAMiCarrera() : abrirFlujo('beneficios'))}
          onGuardado={() => {
            // Registrar el sueño es el logro de este flujo: se celebra.
            sonar('logro')
            if (flujo.editando) irAMiCarrera()
            else abrirFlujo('confirmacion')
          }}
        />
      )
    case 'confirmacion':
      return (
        <Confirmacion
          onSalir={irAMiCarrera}
          onSimular={() => {
            cerrarFlujo()
            navegar(RUTAS.simulador)
          }}
        />
      )
    case 'hoy':
      return <FlujoDosHoy onMasAdelante={irAMiCarrera} onArmarPlan={() => abrirFlujo('plan')} />
    case 'plan':
      return (
        <FlujoDosPlan
          onGuardar={irAMiCarrera}
          onQuiero={() => {
            // Aceptar el plan es la captura de intención de esta variante: se celebra y se registra.
            aceptarPlan()
            sonar('logro')
            avisar(CONFIG.flujoDos.plan.avisoIntencion)
            irAMiCarrera()
          }}
        />
      )
  }
}
