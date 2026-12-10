import { useState } from 'react'
import { HojaInferior } from '../../components/HojaInferior'
import { CONFIG } from '../../config/demo.config'
import { dinero } from '../../domain/format'
import { useDemo } from '../../state/store'
import directoraCrecimiento from '../../assets/figma/sueno/directora-crecimiento.png'

interface Props {
  /** true = se abrió desde el lápiz de la card del sueño. */
  editando: boolean
  onCerrar: () => void
  onAtras: () => void
  onGuardado: () => void
}

/** Modal 2 · Sueño. */
export function SuenoForm({ editando, onCerrar, onAtras, onGuardado }: Props) {
  const { mio, directoraMadre, guardarSueno, sonar } = useDemo()
  const { opciones, otro, maxCaracteresOtro } = CONFIG.suenos
  const previo = editando ? mio.sueno : null

  const [opcion, setOpcion] = useState<string | null>(previo?.opcion ?? null)
  const [textoOtro, setTextoOtro] = useState(previo?.opcion === otro ? previo.texto : '')

  const esOtro = opcion === otro
  const listo = opcion !== null && (!esOtro || textoOtro.trim().length > 0)

  const guardar = () => {
    if (!listo || opcion === null) return
    guardarSueno({ opcion, texto: esOtro ? textoOtro.trim() : opcion, monto: null })
    onGuardado()
  }

  return (
    <HojaInferior
      etiqueta="Registra tu sueño"
      className="hoja--flujo"
      conCerrar
      onCerrar={onCerrar}
      pie={
        <>
          <fry-button hierarchy="secondary" full-width text={editando ? 'Cancelar' : 'Atrás'} onfryClick={onAtras} />
          <fry-button
            hierarchy="primary"
            full-width
            text={editando ? 'Guardar' : 'Siguiente'}
            disabled={!listo}
            onfryClick={guardar}
          />
        </>
      }
    >
      <div className="flujo__cabecera flujo__cabecera--con-x">
        <h2 className="flujo__titulo">
          ¡Es momento de
          <br />
          soñar en grande!
        </h2>
        <p className="flujo__apoyo">
          Como Directora podrías ganar desde {dinero(CONFIG.gananciaDirectora)} por campaña. ¿Qué gran sueño quieres
          cumplir?
        </p>
      </div>

      <div className="sueno">
        <div className="sueno__chips" role="radiogroup" aria-label="Tu sueño">
          {[...opciones, otro].map((o) => (
            <fry-chip
              key={o}
              type="choice"
              size="small"
              name="sueno"
              label={o}
              value={o}
              checked={opcion === o}
              onfryChange={() => {
                sonar('toque')
                setOpcion(o)
              }}
            />
          ))}
        </div>

        {esOtro && (
          <input
            className="campo__input sueno__otro"
            type="text"
            placeholder="Escribe tu sueño"
            aria-label="Escribe tu sueño"
            maxLength={maxCaracteresOtro}
            autoFocus
            value={textoOtro}
            onChange={(e) => setTextoOtro(e.target.value)}
          />
        )}
      </div>

      <div className="confirmacion__aviso">
        {/* Ilustración "Crecimiento DIR" de FrYDA Foundations (33067:17362) en lugar del ícono. */}
        <img className="confirmacion__aviso-img" src={directoraCrecimiento} alt="" />
        Ahora tu Directora {directoraMadre} podrá acompañar tu sueño.
      </div>
    </HojaInferior>
  )
}
