import { useState } from 'react'
import { HojaInferior } from '../../components/HojaInferior'
import { NotaLegal } from '../../components/NotaLegal'
import { CONFIG } from '../../config/demo.config'
import { conMontos, dinero } from '../../domain/format'
import { useDemo } from '../../state/store'
import foto from '../../assets/figma/modal-1/photo-directora.jpg'
import bolsa from '../../assets/figma/modal-1/moneybag.png'
import avion from '../../assets/figma/modal-1/airplane.png'
import moneda from '../../assets/figma/home/ind-ganancia.png'
import monedero from '../../assets/figma/mi-negocio/coinpurse.png'

// Imagen y encuadre de cada ícono; los textos viven en CONFIG.beneficiosDirectora.
const ICONOS = {
  monedero: { imagen: monedero, clase: '' },
  bolsa: { imagen: bolsa, clase: 'paso__icono--bolsa' },
  moneda: { imagen: moneda, clase: '' },
  avion: { imagen: avion, clase: 'paso__icono--avion' },
} as const

interface Props {
  onMasAdelante: () => void
  onQuiero: () => void
}

/** Modal 1 · Beneficios + pregunta de interés. */
export function Beneficios({ onMasAdelante, onQuiero }: Props) {
  const { perfil, avisar } = useDemo()
  // Las que aún no ganan por grupo (Consultora y CEM) ven la versión en condicional.
  const conGrupo = perfil.nivel === 'cemSenior'
  const nivel = CONFIG.niveles.find((n) => n.id === perfil.nivel)
  const activas = String(CONFIG.activasDirectora)
  // El video arranca solo al abrir el modal y se desmonta (se detiene) al cerrar o avanzar.
  // Sin conexión queda la foto con el botón de reproducir.
  const [reproduciendo, setReproduciendo] = useState(() => navigator.onLine)

  const reproducir = () => {
    if (!navigator.onLine) {
      avisar('No hay conexión para reproducir el video.')
      return
    }
    setReproduciendo(true)
  }

  return (
    <HojaInferior
      etiqueta="Beneficios de ser Directora"
      className="hoja--flujo"
      onCerrar={onMasAdelante}
      cabecera={
        <>
          <div className="video">
            <img className="video__portada" src={foto} alt="Directora Yanbal saludando" />
            {reproduciendo ? (
              <iframe
                className="video__reproductor"
                src={`https://www.youtube-nocookie.com/embed/${CONFIG.video.youtubeId}?autoplay=1&playsinline=1&rel=0`}
                title="Video: así gana una Directora"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <button className="video__play" onClick={reproducir} aria-label="Reproducir video">
                <fry-icon name="play-filled" />
              </button>
            )}
          </div>

          <div className="flujo__cabecera">
            <h2 className="flujo__titulo">
              Así una Directora gana desde <span className="acento">{dinero(CONFIG.gananciaDirectora)} por campaña*</span>
            </h2>
            <p className="flujo__apoyo">
              Hoy ganas {dinero(perfil.gananciaActual ?? 0)}{nivel ? ` como ${nivel.nombre}` : ''}. Como Directora, así
              se compondría tu ganancia:
            </p>
          </div>
        </>
      }
      pie={
        <>
          <fry-button hierarchy="secondary" full-width text="Más adelante" onfryClick={onMasAdelante} />
          <fry-button hierarchy="primary" full-width text="Sí, quiero" onfryClick={onQuiero} />
        </>
      }
    >
      <ul className="pasos pasos--borde">
        {CONFIG.beneficiosDirectora.map((b) => (
          <li className="paso" key={b.titulo}>
            <span className={`paso__icono ${ICONOS[b.icono].clase}`}>
              <img src={ICONOS[b.icono].imagen} alt="" />
            </span>
            <span>
              <b className="paso__titulo paso__titulo--con-monto">
                <span>{b.titulo}</span>
                {b.monto !== undefined && <span>{dinero(b.monto)}</span>}
              </b>
              <span className="paso__detalle">
                {(conGrupo || !b.detalleSinGrupo ? b.detalle : b.detalleSinGrupo).replace('{activas}', activas)}
              </span>
            </span>
          </li>
        ))}
      </ul>

      {perfil.avance && (
        <div className="avance">
          <b>Tu avance hacia Directora</b>
          <p>{conMontos(perfil.avance.texto)}</p>
          <span className="avance__barra">
            <i style={{ width: `${perfil.avance.progreso}%` }} />
          </span>
        </div>
      )}

      <div className="flujo__pregunta">
        <h3>¿Te gustaría recorrer este camino?</h3>
        <p className="flujo__apoyo">Decirlo no te compromete a nada. Puedes ir a tu ritmo.</p>
        <NotaLegal tipo="ganancia" className="flujo__legal" />
      </div>
    </HojaInferior>
  )
}
