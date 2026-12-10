import menu from '../assets/figma/home/menu.svg'
import logo from '../assets/figma/home/yanbal-logo.svg'
import bolsa from '../assets/figma/home/bag.svg'

/** Barra superior de Yanbal: el ícono abre el menú lateral; el logo y la bolsa no tienen acción en esta demo. */
export function Cabecera({ onAbrirMenu }: { onAbrirMenu: () => void }) {
  return (
    <header className="cabecera">
      <button className="cabecera__menu" onClick={onAbrirMenu} aria-label="Abrir menú" aria-haspopup="dialog">
        <img src={menu} alt="" />
      </button>
      <img className="cabecera__logo" src={logo} alt="Yanbal" />
      <span className="cabecera__bolsa">
        <img src={bolsa} alt="" />0
      </span>
    </header>
  )
}
