import { NotaLegal } from '../components/NotaLegal'
import { CONFIG, type GrupoDesglose, type LineaDesglose } from '../config/demo.config'
import { dinero } from '../domain/format'
import { etiquetaCampana, partidaDePerfil, simularPlan } from '../domain/simulador'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'
import bolsa from '../assets/figma/mi-negocio/moneybag.png'
import billetes from '../assets/figma/mi-negocio/banner-billetes-b.png'
import monedas from '../assets/figma/mi-negocio/venta-coins.png'
import estrellaChica from '../assets/figma/mi-negocio/venta-star-small.png'
import estrellaGrande from '../assets/figma/mi-negocio/venta-star-large.png'
import monedero from '../assets/figma/mi-negocio/coinpurse.png'
import alerta from '../assets/figma/mi-negocio/alert.png'
import trofeo from '../assets/figma/mi-carrera-sin/award.png'

export function MiCampana() {
  const { sigla, perfil, mio, abrirFlujo, abrirPopupBono, avisar, aceptarPlan, sonar } = useDemo()
  const { actual } = CONFIG.campana
  const campanas = [actual, actual - 1, actual - 2]
  const fueraDeAlcance = () => avisar('Fuera del alcance de esta demo')

  // Las bonificaciones (premios en producto) van aparte: no suman a la ganancia estimada.
  const ganancias = perfil.desglose.filter((grupo) => !grupo.bonificacion)
  const bonificaciones = perfil.desglose.filter((grupo) => grupo.bonificacion).flatMap((grupo) => grupo.lineas)

  // Banner de carrera: solo Emprendedoras que aún no registran su sueño.
  const conBannerCarrera = perfil.grupo === 'emprendedora' && !mio.sueno
  // Lo que dejó el flujo de carrera vive aquí: su sueño (editable) y su intención de ser Directora.
  const sueno = perfil.grupo === 'emprendedora' ? mio.sueno : null
  // El plan que guardó o compartió en el simulador, armado otra vez con sus datos.
  const planGuardado = perfil.grupo === 'emprendedora' && mio.plan ? simularPlan(sigla, mio.plan.activas, mio.sueno?.monto ?? null, mio.plan.campanas, { partida: partidaDePerfil(perfil), nivelEligeCrecer: mio.plan.nivelEligeCrecer }) : null
  const quieroSerDirectora = () => {
    aceptarPlan()
    sonar('logro')
    avisar(CONFIG.flujoDos.plan.avisoIntencion)
  }
  // Banner del bono: Directoras Junior y Senior. Siempre abre Formaciones con el popup.
  const conBannerBono = perfil.grupo === 'directora'
  const verBono = () => {
    abrirPopupBono()
    navegar(RUTAS.formaciones)
  }

  return (
    <div className="negocio">
      <header className="negocio__titulo">
        <p>
          {CONFIG.campana.corte} | {CONFIG.campana.actualizado}
        </p>
        <h1 className="t-titulo">Mi campaña</h1>
      </header>

      <div className="negocio__tabs" role="tablist">
        {campanas.map((c, i) => (
          <button
            key={c}
            role="tab"
            aria-selected={i === 0}
            className={`negocio__tab ${i === 0 ? 'negocio__tab--activa' : ''}`}
            onClick={i === 0 ? undefined : fueraDeAlcance}
          >
            C{c}
          </button>
        ))}
      </div>

      {sueno && (
        <section className="tarjeta mi-sueno" aria-label="Tu sueño y tu intención">
          <div className="sueno-card mi-sueno__sueno">
            <img className="sueno-card__trofeo" src={trofeo} alt="" />
            <div className="sueno-card__texto">
              <span className="sueno-card__etiqueta">Tu sueño</span>
              <b>{sueno.texto}</b>
            </div>
            <button
              className="sueno-card__editar"
              onClick={() => {
                sonar('toque')
                abrirFlujo('sueno', true)
              }}
              aria-label="Editar tu sueño"
            >
              <fry-icon name="edit-01-outline" color="#c94e22" />
            </button>
          </div>
          {mio.planAceptado ? (
            <div className="mi-sueno__intencion mi-sueno__intencion--registrada">
              <span className="mi-sueno__check" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 8.5l3.2 3L13 4.5" />
                </svg>
              </span>
              <div>
                <span className="mi-sueno__rotulo">Tu intención</span>
                <b>Quiero ser Directora</b>
              </div>
            </div>
          ) : (
            <div className="mi-sueno__intencion">
              <div>
                <span className="mi-sueno__rotulo">Tu intención</span>
                <b>¿Quieres ser Directora?</b>
              </div>
              <button className="mi-sueno__quiero" onClick={quieroSerDirectora}>
                Sí, quiero
              </button>
            </div>
          )}
        </section>
      )}

      {planGuardado && (
        <section className="tarjeta mi-plan" aria-label="Tu plan">
          <div className="mi-plan__texto">
            <span className="mi-sueno__rotulo">Tu plan</span>
            <b>Directora en {etiquetaCampana(planGuardado.llegada)}</b>
            <p>
              Empiezas en {etiquetaCampana(planGuardado.inicio)} · {planGuardado.campanas} campañas
            </p>
          </div>
          <button
            className="mi-sueno__quiero"
            onClick={() => {
              sonar('toque')
              navegar(RUTAS.simulador)
            }}
          >
            Ver mi plan
          </button>
        </section>
      )}

      {/* Propuesta B del Figma (Ganancia x Audiencia): las bonificaciones van tras el separador "Además ganas". */}
      <section className="tarjeta ganancia">
        <div className="ganancia__cuerpo">
          <div className="ganancia__cabecera">
            <span className="icono-32 icono-32--bolsa">
              <img src={bolsa} alt="" />
            </span>
            <h2>Ganancia estimada actual</h2>
            <fry-icon name="chevron-up-outline" size="16" />
          </div>

          <div className="ganancia__total">
            <p className="ganancia__monto">{dinero(perfil.gananciaActual ?? 0)}</p>
            <p className="ganancia__ayuda">
              <fry-icon name="info-filled" size="16" />
              <span>Ganancia aproximada a cierre de C{actual}.</span>
            </p>
          </div>

          <div className="desglose">
            {ganancias.map((grupo) => (
              <GrupoGanancia key={grupo.titulo} grupo={grupo} />
            ))}
          </div>

          {bonificaciones.length > 0 && (
            <>
              <p className="ademas">
                <span>Además ganas</span>
              </p>
              <div className="desglose__grupo">
                <FilasDesglose lineas={bonificaciones} />
              </div>
              <p className="ganancia__ayuda">
                <fry-icon name="info-filled" size="16" />
                <span>Valor referencial de los productos. No suma a tu ganancia estimada.</span>
              </p>
            </>
          )}

          {conBannerCarrera && (
            <div className="destacado">
              <img className="destacado__imagen" src={billetes} alt="" />
              <div className="destacado__texto">
                <p className="destacado__frase">
                  Gana desde <b>{dinero(CONFIG.gananciaDirectora)}</b> como Directora por campaña.*
                </p>
                <fry-button
                  hierarchy="secondary"
                  size="small"
                  text="Conoce más"
                  icon-right="arrow-right-outline"
                  onfryClick={() => abrirFlujo('beneficios')}
                />
              </div>
            </div>
          )}

          {conBannerBono && (
            <div className="destacado">
              <img className="destacado__imagen" src={billetes} alt="" />
              <div className="destacado__texto">
                <p className="destacado__frase">
                  Forma una nueva Directora y gana hasta <b>{dinero(CONFIG.bonoFormacion)}</b>.*
                </p>
                <fry-button
                  hierarchy="secondary"
                  size="small"
                  text="Conoce más"
                  icon-right="arrow-right-outline"
                  onfryClick={verBono}
                />
              </div>
            </div>
          )}
        </div>
        <div className="ganancia__pie">
          <button className="enlace" onClick={fueraDeAlcance}>
            Reporte de Honorarios
            <fry-icon name="arrow-up-right-outline" size="24" />
          </button>
        </div>
      </section>

      {conBannerCarrera && <NotaLegal tipo="ganancia" className="negocio__legal" />}
      {conBannerBono && <NotaLegal tipo="bono" className="negocio__legal" />}

      <section className="tarjeta venta">
        <span className="venta__monedas">
          <img src={monedas} alt="" />
        </span>
        <img className="venta__estrella venta__estrella--chica" src={estrellaChica} alt="" />
        <img className="venta__estrella venta__estrella--grande" src={estrellaGrande} alt="" />
        <h2>Venta Personal actual:</h2>
        <p className="venta__monto">{dinero(perfil.campana.ventaPersonal)}</p>
      </section>

      <section className="tarjeta colapsada">
        <span className="icono-32 icono-32--monedero">
          <img src={monedero} alt="" />
        </span>
        <h2>Crédito</h2>
        <span className="etiqueta-estado">Aprobado</span>
        <button className="colapsada__boton" onClick={fueraDeAlcance} aria-label="Ver crédito">
          <fry-icon name="chevron-down-outline" size="16" />
        </button>
      </section>

      <section className="tarjeta colapsada">
        <span className="icono-32">
          <img src={alerta} alt="" />
        </span>
        <h2>Deuda</h2>
        <span className="etiqueta-estado etiqueta-estado--alerta">1 cuota vencida</span>
        <button className="colapsada__boton" onClick={fueraDeAlcance} aria-label="Ver deuda">
          <fry-icon name="chevron-down-outline" size="16" />
        </button>
      </section>
    </div>
  )
}

/** Un grupo del desglose: título y sus líneas. */
function GrupoGanancia({ grupo }: { grupo: GrupoDesglose }) {
  return (
    <div className="desglose__grupo">
      <h3>{grupo.titulo}</h3>
      <FilasDesglose lineas={grupo.lineas} />
    </div>
  )
}

/** Filas concepto / monto; el nombre de un programa es un enlace a Programas. */
function FilasDesglose({ lineas }: { lineas: LineaDesglose[] }) {
  return (
    <>
      {lineas.map((linea) => (
        <p className="desglose__fila" key={linea.concepto}>
          {linea.programa ? (
            <button className="desglose__programa" onClick={() => navegar(RUTAS.programas)}>
              <span>{linea.concepto}</span>
              <fry-icon name="arrow-up-right-outline" size="16" />
            </button>
          ) : (
            <span>{linea.concepto}</span>
          )}
          <span>{dinero(linea.monto)}</span>
        </p>
      ))}
    </>
  )
}
