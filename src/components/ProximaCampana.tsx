import { CONFIG } from '../config/demo.config'
import type { ProximaCampana as Datos } from '../domain/simulador'
import { etiquetaCampana } from '../domain/simulador'

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`

/** "Composición de activas": qué mantener y cuánto crecer en la próxima campaña. */
export function ProximaCampana({ datos, tercera }: { datos: Datos; tercera?: string }) {
  const { hoy, meta, repiten, reactivar, nuevas } = datos
  const { spaFacial } = CONFIG.simulador.plan
  return (
    <section className="proxima" aria-label="Meta de esta campaña">
      <span className="proxima__etiqueta">Esta campaña · {etiquetaCampana(datos.campana)}</span>
      <h2>
        {meta > hoy ? `De ${plural(hoy, 'activa', 'activas')} a ${meta}` : `${tercera ? 'Mantiene' : 'Mantén'} ${plural(hoy, 'activa', 'activas')}`}
      </h2>
      <ul>
        {hoy > 0 && (
          <li className="proxima__fila proxima__fila--repiten">
            <b>{repiten}</b>
            <span>
              <b>Repiten pedido</b>
              {tercera ? 'De sus activas de la campaña pasada.' : 'De tus activas de la campaña pasada.'}
            </span>
          </li>
        )}
        {reactivar > 0 && (
          <li className="proxima__fila proxima__fila--reactivar">
            <b>{reactivar}</b>
            <span>
              <b>Por reactivar</b>
              Para recuperar a las que no repiten.
            </span>
          </li>
        )}
        {nuevas > 0 && (
          <li className="proxima__fila proxima__fila--nuevas">
            <b>{nuevas}</b>
            <span>
              <b>{nuevas === 1 ? 'Nueva con primer pedido' : 'Nuevas con primer pedido'}</b>
              {tercera ? 'Es lo que la hace crecer.' : 'Es lo que te hace crecer.'}
            </span>
          </li>
        )}
      </ul>
      <p className="proxima__como">
        <b>¿Cómo?</b>
        {tercera
          ? `${spaFacial.porSemana} spa faciales por semana contigo: ${spaFacial.porCampana} en la campaña para lograr sus ${plural(nuevas, 'primer pedido', 'primeros pedidos')}.`
          : `${spaFacial.porSemana} spa faciales por semana con tu Directora: ${spaFacial.porCampana} en la campaña para lograr tus ${plural(nuevas, 'primer pedido', 'primeros pedidos')}.`}
      </p>
    </section>
  )
}
