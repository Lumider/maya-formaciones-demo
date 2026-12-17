import { CONFIG, type CampanaCerrada, type EtapaPlanConfig, type FuenteGanancia, type Nivel, type NivelId, type Perfil, type Sigla } from '../config/demo.config'
import { montoLocal } from './format'

/** Campaña absoluta (C1 del año actual = 1) → "C4" este año, "C4 (2027)" si cruza de año. */
export function etiquetaCampana(absoluta: number): string {
  const { anioActual, campanasPorAnio } = CONFIG.simulador
  const anio = anioActual + Math.floor((absoluta - 1) / campanasPorAnio)
  const c = ((absoluta - 1) % campanasPorAnio) + 1
  return `C${c}${anio > anioActual ? ` (${anio})` : ''}`
}

export interface EtapaPlan {
  /** Nivel al que se llega al terminar la etapa. */
  nivel: Nivel
  indiceNivel: number
  desde: number
  hasta: number
  campanas: number
  /** Activas con las que debe cerrar la etapa. */
  metaActivas: number
  /** Venta pública del grupo que pide el ascenso al cerrar la etapa, en soles (null si la etapa no tiene umbral). */
  umbralVenta: number | null
  /** Ganancia de toda la etapa, ya en la moneda del país. */
  ganancia: number
  desglose: { fuente: FuenteGanancia; etiqueta: string; monto: number }[]
  /** Meta de activas de cada campaña de la etapa, con su composición. */
  porCampana: ProximaCampana[]
}

/** Composición de activas de la próxima campaña: mantener (repiten + reactivar) y crecer (nuevas). */
export interface ProximaCampana {
  campana: number
  hoy: number
  meta: number
  repiten: number
  reactivar: number
  nuevas: number
  /** Venta del grupo con la meta de activas cumplida (activas × venta por activa + venta personal), ya en la moneda del país. */
  venta: number
  /** Lo que gana en esa campaña, ya en la moneda del país. */
  ganancia: number
}

export interface Plan {
  inicio: number
  /** Primera campaña ya como Directora. */
  llegada: number
  campanas: number
  /** Campañas que pide la metodología (la lámina) desde donde está hoy; el plan puede elegir otro largo. */
  campanasBase: number
  etapas: EtapaPlan[]
  proxima: ProximaCampana
  /** Campaña en la que la ganancia acumulada alcanza la meta del sueño; null si no hay meta. */
  campanaMeta: number | null
  /** Nivel de Elige Crecer con el que se armó el plan (define el ritmo y el bono cada 3 campañas). */
  nivelEligeCrecer: NivelEligeCrecer
}

export type NivelEligeCrecer = 1 | 2 | 3

/** Punto de partida del plan: las activas de hoy y cómo viene en sus últimas campañas cerradas. */
export interface Partida {
  /** Activas de la campaña actual, lo mismo que ve en el Home. */
  activas: number
  /** Promedio de activas de las campañas del historial, solo como contexto. */
  activasPromedio: number
  /** Activas que repiten pedido de una campaña a la siguiente (0–1). */
  retencion: number
  /** Venta personal promedio, en soles. */
  ventaPersonal: number
  /** Venta del grupo promedio, en soles. */
  ventaGP: number
  /** Activas nuevas que sumó en esas campañas (las que no repetían). */
  nuevasEn3: number
  /** Campañas que abarca el historial (números 1–13), la más antigua y la más reciente. */
  desde: number
  hasta: number
}

/** Resume el historial de campañas cerradas (la más reciente primero) en el punto de partida del plan. */
export function partidaDe(historial: CampanaCerrada[], activasHoy: number): Partida {
  const n = historial.length
  const suma = (f: (c: CampanaCerrada) => number) => historial.reduce((a, c) => a + f(c), 0)
  // Retención: de las activas de cada campaña anterior, cuántas repitieron en la siguiente.
  const pares = historial.slice(0, -1).map((c, i) => ({ repitieron: c.repitieron, base: historial[i + 1].activas }))
  const base = pares.reduce((a, x) => a + x.base, 0)
  const retencion = base > 0 ? pares.reduce((a, x) => a + x.repitieron, 0) / base : CONFIG.simulador.plan.retencion
  return {
    activas: activasHoy,
    activasPromedio: n ? Math.round(suma((c) => c.activas) / n) : activasHoy,
    retencion: Math.min(1, retencion),
    ventaPersonal: n ? Math.round(suma((c) => c.ventaPersonal) / n) : CONFIG.simulador.plan.reglas.ventaPersonalNivel1,
    ventaGP: n ? Math.round(suma((c) => c.ventaGP) / n) : 0,
    nuevasEn3: suma((c) => c.activas - c.repitieron),
    desde: historial[n - 1]?.campana ?? CONFIG.campana.actual,
    hasta: historial[0]?.campana ?? CONFIG.campana.actual,
  }
}

/** Punto de partida de una Emprendedora según su perfil; null si Maya no tiene su historial. */
export function partidaDePerfil(perfil: Perfil): Partida | null {
  return perfil.historial ? partidaDe(perfil.historial, perfil.campana.activasGrupo) : null
}

/** Nivel de Elige Crecer que va con su ritmo: el mayor cuyas activas a crecer ya viene sumando; mínimo el 1. */
export function nivelRecomendado(partida: Partida): NivelEligeCrecer {
  const { niveles } = CONFIG.programas.eligeCrecer
  const logrados = niveles.filter((nivel) => partida.nuevasEn3 >= nivel.activas).length
  return Math.min(3, Math.max(1, logrados)) as NivelEligeCrecer
}

/** Cuánto se estira el plan por cada nivel menos: 3 campañas en planes largos, 2 en los cortos. */
function pasoCampanas(base: number): number {
  return base >= 8 ? 3 : 2
}

/** Campañas del plan según el nivel de Elige Crecer: el 3 es el ritmo de la metodología; el 2 y el 1 lo estiran. */
export function campanasDeNivel(nivel: NivelEligeCrecer, base: number): number {
  return base + (3 - nivel) * pasoCampanas(base)
}

/** Nivel que corresponde a un largo de plan; null si no es uno de los tres. */
export function nivelDeCampanas(campanas: number, base: number): NivelEligeCrecer | null {
  const nivel = ([3, 2, 1] as NivelEligeCrecer[]).find((n) => campanasDeNivel(n, base) === campanas)
  return nivel ?? null
}

/** Venta pública del grupo con `activas` en el grupo, más la venta personal de la Emprendedora (por defecto, el Nivel 1). */
export function ventaGrupo(activas: number, ventaPersonal = CONFIG.simulador.plan.reglas.ventaPersonalNivel1): number {
  return activas * CONFIG.simulador.plan.reglas.ventaPorActiva + ventaPersonal
}

/** Activas con las que se cierra una etapa: las que pide su umbral de venta, nunca menos que la lámina. */
function metaFinal(e: EtapaPlanConfig, base: number): number {
  const { ventaPorActiva, ventaPersonalNivel1, umbrales } = CONFIG.simulador.plan.reglas
  const umbral = umbrales[e.llega]
  const porUmbral = umbral === undefined ? 0 : Math.ceil((umbral - ventaPersonalNivel1) / ventaPorActiva)
  return Math.max(base, e.activas[e.activas.length - 1] ?? base, porUmbral)
}

/**
 * Serie de metas de activas de una etapa: las de la lámina, y donde no hay, crecimiento en partes
 * iguales hasta la meta final. Si el umbral pide más que la última celda de la lámina, esa celda sube.
 */
function serieActivas(e: EtapaPlanConfig, base: number): number[] {
  const total = e.activas.length
  const final = metaFinal(e, base)
  return e.activas.map((a, i) => (i === total - 1 ? final : (a ?? Math.round(base + ((final - base) * (i + 1)) / total))))
}

/** Lee una serie de la lámina en una posición fraccionaria, interpolando entre celdas vecinas. */
function leer(serie: number[], t: number): number {
  const i = Math.floor(t)
  const a = serie[i]
  const b = serie[Math.min(serie.length - 1, i + 1)]
  return Math.round(a + (b - a) * (t - i))
}

/** Reparte n campañas entre las etapas en proporción a su largo en la lámina (mínimo 1 por etapa, suma exacta). */
function repartir(largos: number[], n: number): number[] {
  const total = largos.reduce((a, x) => a + x, 0)
  const exactos = largos.map((l) => (n * l) / total)
  const reparto = exactos.map((x) => Math.max(1, Math.floor(x)))
  // Lo que falta (o sobra) se ajusta por mayor (o menor) resto.
  const restos = exactos.map((x, i) => ({ i, resto: x - reparto[i] }))
  let faltan = n - reparto.reduce((a, x) => a + x, 0)
  for (const { i } of [...restos].sort((a, b) => b.resto - a.resto)) {
    if (faltan <= 0) break
    reparto[i]++
    faltan--
  }
  for (const { i } of [...restos].sort((a, b) => a.resto - b.resto)) {
    if (faltan >= 0) break
    if (reparto[i] > 1) {
      reparto[i]--
      faltan++
    }
  }
  return reparto
}

/**
 * Arma el plan hasta Directora a partir del estatus y de las activas de hoy.
 * La lámina son 9 campañas; quien ya es Consultora Emprendedora Senior entra en la segunda
 * etapa y quien ya tiene las activas de las primeras campañas, se las salta.
 * Con `campanasElegidas` el plan se estira o se comprime a ese largo: las metas de activas se
 * leen de la lámina interpolando. La ganancia de cada campaña sale de las reglas del config
 * (venta personal, Incorpora y Gana por cada nueva, porcentaje del grupo) y el bono de Elige
 * Crecer del nivel elegido se cobra cada 3 campañas. Con `partida` (el historial real de la
 * Emprendedora) la retención y la venta personal son las suyas en vez de las del config.
 */
export interface AjustesPlan {
  partida?: Partida | null
  /** Si no viene, el que corresponde al largo del plan (o el 3). */
  nivelEligeCrecer?: NivelEligeCrecer | null
}

export function simularPlan(
  sigla: Sigla,
  activasHoy: number,
  meta: number | null,
  campanasElegidas: number | null = null,
  ajustes: AjustesPlan = {},
): Plan {
  const { etapas: config, fuentes, reglas, primerosPedidos } = CONFIG.simulador.plan
  const eligeCrecer = CONFIG.programas.eligeCrecer
  const partida = ajustes.partida ?? null
  const retencion = partida?.retencion ?? CONFIG.simulador.plan.retencion
  const ventaPersonal = partida?.ventaPersonal ?? reglas.ventaPersonalNivel1
  const inicio = CONFIG.campana.actual
  const primera = Math.max(0, config.findIndex((e) => e.desde.includes(sigla)))
  const recorrido = config.slice(primera)
  const idsFuente = Object.keys(fuentes) as FuenteGanancia[]

  // Solo en la etapa de partida: campañas cuya meta de activas ya cumple (deja al menos una).
  const totalPartida = recorrido[0].activas.length
  const saltadasPartida = Math.min(totalPartida - 1, serieActivas(recorrido[0], activasHoy).filter((a) => a <= activasHoy).length)
  const largos = recorrido.map((e, n) => e.activas.length - (n === 0 ? saltadasPartida : 0))
  const campanasBase = largos.reduce((a, x) => a + x, 0)
  const reparto = campanasElegidas !== null && campanasElegidas !== campanasBase ? repartir(largos, campanasElegidas) : largos
  const totalCampanas = reparto.reduce((a, x) => a + x, 0)
  const nivelEligeCrecer: NivelEligeCrecer = ajustes.nivelEligeCrecer ?? nivelDeCampanas(totalCampanas, campanasBase) ?? 3
  const bonoEligeCrecer = eligeCrecer.niveles[nivelEligeCrecer - 1].bono.PE

  const etapas: EtapaPlan[] = []
  // Activas con las que se llega a cada campaña: las de hoy y luego la meta de la anterior.
  let previas = activasHoy
  let cursor = inicio
  let base = activasHoy
  let acumulado = 0
  let campanaMeta: number | null = null

  recorrido.forEach((e, n) => {
    const total = e.activas.length
    const saltadas = n === 0 ? saltadasPartida : 0
    const largo = largos[n]
    const campanas = reparto[n]
    const serie = serieActivas(e, base)
    // Posición en la lámina de cada campaña del plan; con el largo de la lámina, las celdas tal cual.
    const posicion = (j: number) => (campanas === 1 ? total - 1 : saltadas + (j * (largo - 1)) / (campanas - 1))
    // Durante la etapa gana con el porcentaje del nivel que ya tiene (el que alcanzó la etapa anterior).
    const nivelTenido: NivelId = primera + n === 0 ? 'cem' : config[primera + n - 1].llega
    const { red } = reglas
    const gananciaRed = (c: ProximaCampana): number => {
      // En soles, como el resto de las celdas (el desglose las lleva a la moneda del país).
      const venta = ventaGrupo(c.meta, ventaPersonal)
      const alto = nivelTenido === 'aspirante' && venta >= red.aspiranteAlto.ventaGrupo
      const porcentaje = alto ? red.aspiranteAlto.porcentaje : red.porcentaje[nivelTenido]
      const monto = Math.round((porcentaje * venta) / 5) * 5
      return Math.min(monto, red.tope[nivelTenido] ?? Infinity)
    }
    const celda = (fuente: FuenteGanancia, c: ProximaCampana, j: number): number => {
      switch (fuente) {
        case 'ventaPersonal':
          return reglas.ventaPersonal
        case 'incorporaYGana':
          return reglas.incorporaYGanaPorNueva * c.nuevas
        case 'red':
          return gananciaRed(c)
        case 'eligeCrecer':
          // El bono se cobra al cerrar cada ciclo de 3 campañas del plan.
          return (cursor - inicio + j + 1) % eligeCrecer.campanas === 0 ? bonoEligeCrecer : 0
      }
    }

    const porCampana: ProximaCampana[] = []
    for (let j = 0; j < campanas; j++) {
      const paso = leer(serie, posicion(j))
      const repiten = Math.round(previas * retencion)
      // Siempre se piden los primeros pedidos de la metodología; si con ellos se supera la meta
      // de la lámina, la meta sube (ese excedente es el colchón frente a la retención).
      const metaCampana = Math.max(previas, paso, repiten + primerosPedidos)
      const nuevas = Math.max(primerosPedidos, metaCampana - previas)
      porCampana.push({
        campana: cursor + j,
        hoy: previas,
        meta: metaCampana,
        repiten,
        reactivar: metaCampana - repiten - nuevas,
        nuevas,
        venta: montoLocal(ventaGrupo(metaCampana, ventaPersonal)),
        ganancia: 0,
      })
      previas = metaCampana
    }
    const porFuente = idsFuente.map((fuente) => ({ fuente, celdas: porCampana.map((c, j) => celda(fuente, c, j)) }))
    const desglose = porFuente
      .map(({ fuente, celdas }) => ({
        fuente,
        etiqueta: fuentes[fuente],
        monto: montoLocal(celdas.reduce((a, x) => a + x, 0)),
      }))
      .filter((d) => d.monto > 0)
    for (let j = 0; j < campanas; j++) {
      const deLaCampana = montoLocal(porFuente.reduce((a, f) => a + f.celdas[j], 0))
      porCampana[j].ganancia = deLaCampana
      acumulado += deLaCampana
      if (campanaMeta === null && meta !== null && acumulado >= meta) campanaMeta = cursor + j
    }
    const indiceNivel = CONFIG.niveles.findIndex((x) => x.id === e.llega)
    etapas.push({
      nivel: CONFIG.niveles[indiceNivel],
      indiceNivel,
      desde: cursor,
      hasta: cursor + campanas - 1,
      campanas,
      metaActivas: porCampana[porCampana.length - 1].meta,
      umbralVenta: reglas.umbrales[e.llega] ?? null,
      ganancia: desglose.reduce((a, d) => a + d.monto, 0),
      desglose,
      porCampana,
    })
    cursor += campanas
    base = previas
  })

  // Si la meta no se alcanza antes, se sigue sumando ya como Directora.
  if (campanaMeta === null && meta !== null && meta > acumulado) {
    campanaMeta = cursor + Math.ceil((meta - acumulado) / montoLocal(CONFIG.gananciaDirectora)) - 1
  }

  const proxima = etapas[0].porCampana[0]
  return { inicio, llegada: cursor, campanas: cursor - inicio, campanasBase, etapas, proxima, campanaMeta, nivelEligeCrecer }
}

/**
 * Opciones de largo del plan que se ofrecen en el simulador, alrededor del de la metodología
 * (`campanasBase`, la del medio, que es la recomendada): más corto exige más, más largo relaja.
 */
export function opcionesCampanas(base: number): number[] {
  const paso = pasoCampanas(base)
  return [Math.max(2, base - paso), base, base + paso]
}

/** Estatus desde el que parte el plan de una candidata o emprendedora, según su nivel. */
export function siglaDeNivel(nivel: NivelId): Sigla {
  return nivel === 'consultora' ? 'CNS' : nivel === 'cem' ? 'CEM' : 'CES'
}

// Caso de la Calculadora Potencial Directora de BDM (docs/propuesta-simulador-calculadora-bdm.md):
// una Consultora con 2 activas llega a Directora en la décima campaña, con 23 activas al cerrar
// Aspirante y 39 al cerrar el plan.
if (import.meta.env.DEV) {
  const plan = simularPlan('CNS', 2, null)
  const metas = plan.etapas.map((e) => e.metaActivas)
  if (plan.campanas !== 9 || metas[1] !== 23 || metas[2] !== 39) {
    console.error(`[simulador] El plan de referencia da ${plan.campanas} campañas y metas ${metas.join('/')}; se esperaban 9 y 13/23/39`)
  }
}
