import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useState, useEffect } from 'react'
import CartDrawer from './CartDrawer.jsx'

const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'

export default function Header() {
  const { count, aviso } = useCart()
  const [open, setOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (aviso && aviso.includes('agregado')) {
      setOpen(true)
    }
  }, [aviso])

  function cerrarMenu() {
    setMenuOpen(false)
  }

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" onClick={cerrarMenu}>
          <span className="logo-dot" />
          {STORE_NAME}
        </Link>

        <button
          className="menu-btn"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {menuOpen ? '✕' : '☰'}
        </button>

        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`}>
          <Link to="/" onClick={cerrarMenu}>Inicio</Link>
          <Link to="/catalogo" onClick={cerrarMenu}>Catálogo</Link>
          <Link to="/catalogo?categoria=laptop" onClick={cerrarMenu}>Laptops</Link>
          <Link to="/catalogo?categoria=impresora" onClick={cerrarMenu}>Impresoras</Link>
          <Link to="/catalogo?categoria=accesorio" onClick={cerrarMenu}>Accesorios</Link>
          <Link to="/catalogo?oferta=1" onClick={cerrarMenu}>Ofertas</Link>
        </nav>

        <div className="header-actions">
          <button className="cart-btn" onClick={() => setOpen(true)}>
            🛒 <span className="cart-text">Carrito</span> <span className="badge">{count}</span>
          </button>
        </div>
      </div>

      {open && <CartDrawer onClose={() => setOpen(false)} />}
    </header>
  )
}
