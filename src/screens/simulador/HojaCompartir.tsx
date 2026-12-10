import { useState } from 'react'
import { HojaInferior } from '../../components/HojaInferior'
import directora from '../../assets/figma/simulador-v1/directora.png'

interface Props {
  directora: string
  /** Mensaje propuesto; la usuaria lo puede editar antes de enviarlo. */
  mensaje: string
  onCerrar: () => void
  onEnviar: (texto: string) => void
}

const MAXIMO = 300

/** "Escríbele a tu Directora": revisa el mensaje con el plan y lo manda por WhatsApp (simulado). */
export function HojaCompartir(props: Props) {
  const [texto, setTexto] = useState(props.mensaje)
  const listo = texto.trim().length > 0
  return (
    <HojaInferior
      etiqueta="Escríbele a tu Directora"
      conCerrar
      onCerrar={props.onCerrar}
      className="hoja-plan"
      cabecera={
        <div className="hoja-plan__cab">
          <img className="hoja-plan__avatar" src={directora} alt="" />
          <div>
            <b>Escríbele a {props.directora}</b>
            <span>Tu Directora</span>
          </div>
        </div>
      }
      pie={
        <fry-button
          hierarchy="primary"
          full-width
          icon-left="whatsapp-outline"
          text="Enviar por WhatsApp"
          disabled={!listo || undefined}
          onfryClick={() => listo && props.onEnviar(texto.trim())}
        />
      }
    >
      <div className="hoja-plan__cuerpo">
        <p>Revisa y edita el mensaje antes de enviarlo.</p>
        <label className="mensaje">
          <span className="mensaje__rotulo">Tu mensaje</span>
          <textarea className="mensaje__campo" value={texto} maxLength={MAXIMO} rows={5} onChange={(e) => setTexto(e.target.value)} />
          <span className="mensaje__contador" aria-live="polite">
            {texto.length} / {MAXIMO}
          </span>
        </label>
        <p className="hoja-plan__ayuda">Puedes cambiar el texto como prefieras.</p>
      </div>
    </HojaInferior>
  )
}
