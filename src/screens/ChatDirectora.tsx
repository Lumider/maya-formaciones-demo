import { ChatSimulado } from '../components/ChatSimulado'
import { mensajeADirectora, respuestaDeDirectora } from '../domain/carrera'
import { navegar, RUTAS } from '../state/router'
import { useDemo } from '../state/store'

/** "Habla con tu Directora": chat simulado con la Directora madre de la Emprendedora. */
export function ChatDirectora() {
  const { sesion, perfil, mio, directoraMadre, borrador, dejarBorrador, sonar } = useDemo()
  // Si viene del simulador, el mensaje ya trae el plan armado.
  const mensaje =
    borrador?.chat === 'directora'
      ? borrador.texto
      : mensajeADirectora({ nombre: sesion?.nombre ?? '', directora: directoraMadre, perfil, sueno: mio.sueno })
  return (
    <ChatSimulado
      chatId="directora"
      contacto={directoraMadre}
      subtitulo="Tu Directora"
      mensaje={mensaje}
      respuesta={respuestaDeDirectora({ nombre: sesion?.nombre ?? '', perfil, sueno: mio.sueno })}
      etiquetaVolver="Volver a Mi campaña"
      onVolver={() => {
        dejarBorrador(null)
        navegar(RUTAS.miCampana)
      }}
      alEnviar={() => sonar('enviar')}
    />
  )
}
