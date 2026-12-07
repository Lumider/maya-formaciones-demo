import { useState } from 'react'
import { NotaLegal } from '../components/NotaLegal'
import { PreguntaActivas } from '../components/PreguntaActivas'
import { ProximaCampana } from '../components/ProximaCampana'
import { CONFIG } from '../config/demo.config'
import { indiceNivel } from '../domain/carrera'
import { dinero, dineroLocal } from '../domain/format'
import { etiquetaCampana, simularPlan } from '../domain/simulador'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import { HojaNivel } from './carrera/HojaNivel'
import { PlanHistoria } from './PlanHistoria'
import estrella from '../assets/figma/mi-carrera-sin/node-star-white.svg'
import check from '../assets/figma/mi-carrera-sin/node-check-white.svg'
import trofeo from '../assets/figma/mi-carrera-sin/node-trophy.svg'
import trofeoSueno from '../assets/figma/mi-carrera-sin/award.png'

/**
 * Simulador de carrera para Emprendedoras (CNS, CEM, CEM Senior): el plan de 9 campañas.
 * Pensado para usuarias poco digitales: una sola pregunta (sus activas de hoy), botones
 * grandes, nada que escribir y sin volver a pedir lo que Maya ya sabe (nivel y sueño).
 */
export function Simulador() {
  const { sigla, perfil, mio, sesion, directoraMadre, sonar, dejarBorrador } = useDemo()
  const [activas, setActivas] = useState<number | null>(null)
  // Largo del plan que elige en la historia; null hasta que elige (se arma con el de la lámina).
  const [campanas, setCampanas] = useState<number | null>(null)
  // Primero el plan se cuenta como historia; "Ver mi plan completo" abre la vista detallada.
  const [vista, setVista] = useState<'historia' | 'plan'>('historia')
  const [nivelAbierto, setNivelAbierto] = useState<number | null>(null)

  const nivelActual = CONFIG.niveles[indiceNivel(perfil)]
  const sueno = mio.sueno
  const hablarConDirectora = () => {
    sonar('toque')
    navegar(RUTAS.chatDirectora)
  }

  if (activas === null) {
    return (
      <PreguntaActivas
        pregunta="¿Cuántas activas tienes hoy en tu grupo?"
        ayuda="Activas son las consultoras de tu grupo que pasaron pedido esta campaña. Si no tienes ninguna, deja 0."
        inicial={perfil.campana.activasGrupo}
        textoFinal="Ver mi plan"
        sonar={sonar}
        onSalir={() => navegar(RUTAS.miCarrera)}
        onListo={(n) => {
          // Ver el plan armado es el logro del simulador: se celebra.
          sonar('logro')
          setActivas(n)
          setCampanas(null)
          setVista('historia')
        }}
      />
    )
  }

  const plan = simularPlan(sigla, activas, sueno?.monto ?? null, campanas)
  const cambiarPlan = () => {
    setActivas(null)
    setCampanas(null)
  }

  // El mensaje a la Directora lleva el plan resumido; se deja listo en el chat.
  const compartirConDirectora = () => {
    sonar('enviar')
    dejarBorrador({
      chat: 'directora',
      texto: `Hola ${directoraMadre} 👋 Soy ${sesion?.nombre ?? ''}. Armé mi plan en Maya: sería Directora en ${etiquetaCampana(plan.llegada)}, en ${plan.campanas} campañas desde ${etiquetaCampana(plan.inicio)}. Esta campaña paso de ${plan.proxima.hoy} a ${plan.proxima.meta} activas. ¿Lo armamos juntas? Dime cuándo podemos conversar.`,
    })
    navegar(RUTAS.chatDirectora)
  }

  if (vista === 'historia') {
    return (
      <>
        <PlanHistoria
          plan={plan}
          nombre={sesion?.nombre ?? ''}
          nivelActual={nivelActual.nombre}
          sueno={sueno}
          sonar={sonar}
          campanasElegidas={campanas}
          onElegirCampanas={setCampanas}
          onVerNivel={setNivelAbierto}
          onCompartir={compartirConDirectora}
          onVerPlan={() => {
            sonar('avance')
            setVista('plan')
          }}
          onCambiar={cambiarPlan}
          onSalir={() => navegar(RUTAS.miCarrera)}
        />
        {nivelAbierto !== null && (
          <HojaNivel
            indice={nivelAbierto}
            onCambiar={setNivelAbierto}
            onCerrar={() => setNivelAbierto(null)}
            onHablar={hablarConDirectora}
          />
        )}
      </>
    )
  }

  return (
    <div className="simulador">
      <div className="simulador__barra">
        <button className="regresar" onClick={() => setVista('historia')}>
          <fry-icon name="chevron-left-outline" size="16" />
          Regresar
        </button>
      </div>

      <span className="simulador__etiqueta">Tu plan</span>
      <h1 className="simulador__pregunta">Serías Directora en {etiquetaCampana(plan.llegada)}</h1>
      <p className="simulador__ayuda">
        Empiezas en {etiquetaCampana(plan.inicio)} y llegas en {plan.campanas} campañas, paso a paso.
      </p>

      <ProximaCampana datos={plan.proxima} />

      <ol className="plan">
        <li className="plan__paso plan__paso--hoy">
          <span className="plan__punto">
            <img src={check} alt="" />
          </span>
          <div>
            <b>Hoy · {nivelActual.nombre}</b>
            {perfil.gananciaActual !== null && <p>Tu ganancia estimada: {dinero(perfil.gananciaActual)} por campaña</p>}
          </div>
        </li>
        {plan.etapas.map((e) => {
          const esMeta = e.nivel.id === 'directora'
          return (
            <li className={`plan__paso ${esMeta ? 'plan__paso--meta' : ''}`} key={e.nivel.id}>
              <span className="plan__punto">
                <img src={esMeta ? trofeo : estrella} alt="" />
              </span>
              <div>
                <b>{esMeta ? 'Fórmate y sé Directora' : `Llega a ${e.nivel.nombre}`}</b>
                <p className="plan__cuando">
                  {e.campanas === 1
                    ? `${etiquetaCampana(e.desde)} · 1 campaña`
                    : `De ${etiquetaCampana(e.desde)} a ${etiquetaCampana(e.hasta)} · ${e.campanas} campañas`}
                </p>
                <p className="plan__meta">Cierra con {e.metaActivas} activas</p>
                <details className="plan__desglose">
                  <summary>Ver campaña por campaña</summary>
                  <ul className="plan__campanas" aria-label="Activas por campaña">
                    {e.porCampana.map((c) => (
                      <li key={c.campana}>
                        <span className="plan__campana">{etiquetaCampana(c.campana)}</span>
                        <span>
                          <b>{c.meta} activas</b>
                          {c.hoy > 0 && `Repiten ${c.repiten}`}
                          {c.reactivar > 0 && ` · reactiva ${c.reactivar}`}
                          {c.nuevas > 0 && `${c.hoy > 0 ? ' · ' : ''}suma ${c.nuevas} ${c.nuevas === 1 ? 'nueva' : 'nuevas'}`}
                        </span>
                      </li>
                    ))}
                  </ul>
                </details>
                <p>En esta etapa ganarías {dineroLocal(e.ganancia)}*</p>
                <details className="plan__desglose">
                  <summary>Ver de dónde sale</summary>
                  <ul>
                    {e.desglose.map((d) => (
                      <li key={d.fuente}>
                        <span>{d.etiqueta}</span>
                        <span>{dineroLocal(d.monto)}</span>
                      </li>
                    ))}
                  </ul>
                </details>
                <button className="plan__enlace" onClick={() => {
                    sonar('abrir')
                    setNivelAbierto(e.indiceNivel)
                  }}>
                  Ver qué necesitas
                </button>
              </div>
            </li>
          )
        })}
        <li className="plan__llegada">
          <b>¡Directora desde {etiquetaCampana(plan.llegada)}!</b>
          <p>
            Ganarías <b>desde {dinero(CONFIG.gananciaDirectora)} por campaña*</b>
          </p>
        </li>
      </ol>

      {sueno && (
        <div className="plan__sueno">
          <img src={trofeoSueno} alt="" />
          <div>
            <b>Tu sueño: {sueno.texto}</b>
            {sueno.monto !== null && plan.campanaMeta !== null && (
              <p>
                Con este plan juntarías tu meta de {dineroLocal(sueno.monto)} en <b>{etiquetaCampana(plan.campanaMeta)}</b>
                {plan.campanaMeta < plan.llegada ? ', antes de ser Directora.' : ', ya como Directora.'}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="simulador__acciones">
        <p>No vas sola: arma este plan con tu Directora.</p>
        <fry-button hierarchy="primary" full-width icon-left="whatsapp-outline" text="Habla con tu Directora" onfryClick={hablarConDirectora} />
        <fry-button hierarchy="secondary" full-width text="Cambiar mi plan" onfryClick={cambiarPlan} />
      </div>
      <NotaLegal tipo="simulador" />

      {nivelAbierto !== null && (
        <HojaNivel
          indice={nivelAbierto}
          onCambiar={setNivelAbierto}
          onCerrar={() => setNivelAbierto(null)}
          onHablar={hablarConDirectora}
        />
      )}
    </div>
  )
}
