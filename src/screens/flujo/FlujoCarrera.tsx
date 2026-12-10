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
 * Lo que captura (sueño e intención de ser Directora) vive en Mi Campaña: al salir del flujo
 * se llega ahí. Al editar el sueño se vuelve a la pantalla desde la que se abrió.
 */
export function FlujoCarrera() {
  const { flujo, perfil, abrirFlujo, cerrarFlujo, aceptarPlan, sonar, avisar } = useDemo()
  if (!flujo || perfil.grupo !== 'emprendedora') return null

  const irAMiCampana = () => {
    cerrarFlujo()
    if (!flujo.editando) navegar(RUTAS.miCampana)
  }

  switch (flujo.paso) {
    // El selector ya no se abre desde las pantallas: la demo va siempre por el flujo paso a paso.
    // Se conserva por si en entrevistas se quiere comparar con "Mi plan directo" (abrirFlujo('selector')).
    case 'selector':
      return (
        <SelectorFlujo
          onCerrar={cerrarFlujo}
          onGuiado={() => abrirFlujo('beneficios')}
          onDirecto={() => abrirFlujo('hoy')}
        />
      )
    case 'beneficios':
      // "Más adelante" no guarda nada: el banner de Mi Campaña queda como invitación.
      // "Sí, quiero" registra la intención de ser Directora.
      return <Beneficios onMasAdelante={irAMiCampana} onQuiero={() => {
            aceptarPlan()
            sonar('avance')
            abrirFlujo('sueno')
          }} />
    case 'sueno':
      return (
        <SuenoForm
          editando={flujo.editando}
          onCerrar={irAMiCampana}
          onAtras={() => (flujo.editando ? irAMiCampana() : abrirFlujo('beneficios'))}
          onGuardado={() => {
            // Registrar el sueño es el logro de este flujo: se celebra.
            sonar('logro')
            if (flujo.editando) irAMiCampana()
            else abrirFlujo('confirmacion')
          }}
        />
      )
    case 'confirmacion':
      return (
        <Confirmacion
          onSalir={irAMiCampana}
          onSimular={() => {
            cerrarFlujo()
            navegar(RUTAS.simulador)
          }}
        />
      )
    case 'hoy':
      return <FlujoDosHoy onMasAdelante={irAMiCampana} onArmarPlan={() => abrirFlujo('plan')} />
    case 'plan':
      return (
        <FlujoDosPlan
          onGuardar={irAMiCampana}
          onQuiero={() => {
            // Aceptar el plan es la captura de intención de esta variante: se celebra y se registra.
            aceptarPlan()
            sonar('logro')
            avisar(CONFIG.flujoDos.plan.avisoIntencion)
            irAMiCampana()
          }}
        />
      )
  }
}
