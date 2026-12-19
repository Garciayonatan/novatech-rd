import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useState, useEffect } from 'react'
import CartDrawer from './CartDrawer.jsx'

const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'

export default function Header() {
  const { count, aviso } = useCart()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (aviso && aviso.includes('agregado')) {
      setOpen(true)
    }
  }, [aviso])

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo">
          <span className="logo-dot" />
          {STORE_NAME}
        </Link>
        <nav className="nav">
          <Link to="/">Inicio</Link>
          <Link to="/catalogo">Catálogo</Link>
          <Link to="/catalogo?categoria=laptop">Laptops</Link>
          <Link to="/catalogo?categoria=impresora">Impresoras</Link>
          <Link to="/catalogo?categoria=accesorio">Accesorios</Link>
          <Link to="/catalogo?oferta=1">Ofertas</Link>
        </nav>
        <div className="header-actions">
          <button className="cart-btn" onClick={() => setOpen(true)}>
            🛒 Carrito <span className="badge">{count}</span>
          </button>
        </div>
      </div>
      {open && <CartDrawer onClose={() => setOpen(false)} />}
    </header>
  )
}
