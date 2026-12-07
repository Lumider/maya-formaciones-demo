import { CONFIG, type FuenteGanancia, type Nivel, type NivelId, type Sigla } from '../config/demo.config'
import { montoDesdeDolares, montoLocal } from './format'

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
}

export interface Plan {
  inicio: number
  /** Primera campaña ya como Directora. */
  llegada: number
  campanas: number
  etapas: EtapaPlan[]
  proxima: ProximaCampana
  /** Campaña en la que la ganancia acumulada alcanza la meta del sueño; null si no hay meta. */
  campanaMeta: number | null
}

/**
 * Arma el plan de 9 campañas hasta Directora a partir del estatus y de las activas de hoy.
 * Quien ya es Consultora Emprendedora Senior entra en la segunda etapa; quien ya tiene las
 * activas de las primeras campañas, se las salta.
 */
export function simularPlan(sigla: Sigla, activasHoy: number, meta: number | null): Plan {
  const { etapas: config, fuentes, retencion, primerosPedidos } = CONFIG.simulador.plan
  const inicio = CONFIG.campana.actual
  const primera = Math.max(0, config.findIndex((e) => e.desde.includes(sigla)))

  const etapas: EtapaPlan[] = []
  // Activas con las que se llega a cada campaña: las de hoy y luego la meta de la anterior.
  let previas = activasHoy
  let cursor = inicio
  let base = activasHoy
  let acumulado = 0
  let campanaMeta: number | null = null

  config.slice(primera).forEach((e, n) => {
    const total = e.activas.length
    const final = Math.max(base, e.activas[total - 1] ?? base)
    // Solo en la etapa de partida: campañas cuya meta de activas ya cumple (deja al menos una).
    // Si la lámina no da la meta de una campaña, se toma la implícita (crecimiento repartido en partes iguales).
    const metaImplicita = (i: number) => e.activas[i] ?? Math.round(base + ((final - base) * (i + 1)) / total)
    const saltadas = n === 0 ? Math.min(total - 1, e.activas.filter((_, i) => metaImplicita(i) <= activasHoy).length) : 0
    const campanas = total - saltadas
    const porCampana: ProximaCampana[] = []
    for (let i = saltadas; i < total; i++) {
      // Sin meta en la lámina: se reparte el crecimiento en partes iguales.
      const paso = e.activas[i] ?? Math.round(base + ((final - base) * (i - saltadas + 1)) / campanas)
      const repiten = Math.round(previas * retencion)
      // Siempre se piden los primeros pedidos de la metodología; si con ellos se supera la meta
      // de la lámina, la meta sube (ese excedente es el colchón frente a la retención).
      const metaCampana = Math.max(previas, paso, repiten + primerosPedidos)
      const nuevas = Math.max(primerosPedidos, metaCampana - previas)
      porCampana.push({
        campana: cursor + i - saltadas,
        hoy: previas,
        meta: metaCampana,
        repiten,
        reactivar: metaCampana - repiten - nuevas,
        nuevas,
      })
      previas = metaCampana
    }
    const desglose = (Object.keys(fuentes) as FuenteGanancia[])
      .map((fuente) => ({
        fuente,
        etiqueta: fuentes[fuente],
        monto: montoDesdeDolares(e.ganancias[fuente].slice(saltadas).reduce((a, x) => a + x, 0)),
      }))
      .filter((d) => d.monto > 0)
    for (let i = saltadas; i < total; i++) {
      const deLaCampana = (Object.keys(fuentes) as FuenteGanancia[]).reduce((a, f) => a + e.ganancias[f][i], 0)
      acumulado += montoDesdeDolares(deLaCampana)
      if (campanaMeta === null && meta !== null && acumulado >= meta) campanaMeta = cursor + i - saltadas
    }
    const indiceNivel = CONFIG.niveles.findIndex((x) => x.id === e.llega)
    etapas.push({
      nivel: CONFIG.niveles[indiceNivel],
      indiceNivel,
      desde: cursor,
      hasta: cursor + campanas - 1,
      campanas,
      metaActivas: porCampana[porCampana.length - 1].meta,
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
  return { inicio, llegada: cursor, campanas: cursor - inicio, etapas, proxima, campanaMeta }
}

/** Estatus desde el que parte el plan de una candidata o emprendedora, según su nivel. */
export function siglaDeNivel(nivel: NivelId): Sigla {
  return nivel === 'consultora' ? 'CNS' : nivel === 'cem' ? 'CEM' : 'CES'
}
