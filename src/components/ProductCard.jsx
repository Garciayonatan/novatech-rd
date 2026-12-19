import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'

export default function ProductCard({ producto, onVerDetalle }) {
  const { addToCart, cart } = useCart()
  const [cantidad, setCantidad] = useState(1)

  const enCarrito = cart.find((i) => i.id === producto.id)?.cantidad || 0
  const stockDisponible = producto.agotado ? 0 : Math.max(0, Number(producto.stock || 0) - enCarrito)
  const agotado = stockDisponible <= 0

  const precioFinal =
    producto.en_oferta && producto.precio_oferta
      ? Number(producto.precio_oferta)
      : Number(producto.precio)

  async function handleAgregar(e) {
    e.stopPropagation()
    if (agotado) return
    await addToCart({ ...producto, precio: precioFinal }, cantidad)
    setCantidad(1)
  }

  return (
    <div className="card card-clickable" onClick={() => onVerDetalle(producto)}>
      <div className="card-img">
        {producto.imagen_url ? (
          <img src={producto.imagen_url} alt={producto.nombre} />
        ) : (
          <span>💻</span>
        )}
        {agotado ? (
          <span className="agotado-badge">AGOTADO</span>
        ) : (
          producto.en_oferta && <span className="oferta-badge">OFERTA</span>
        )}
      </div>

      <div className="card-body">
        <span className="card-cat">{producto.categoria}</span>
        <h4>{producto.nombre}</h4>
        <p className="card-brand">{producto.marca || 'Genérico'}</p>

        {producto.descripcion && (
          <p className="card-desc">{producto.descripcion}</p>
        )}

        {producto.en_oferta && producto.precio_oferta ? (
          <p className="card-price">
            <span className="precio-tachado">
              RD${Number(producto.precio).toLocaleString()}
            </span>
            <span className="precio-oferta">
              RD${Number(producto.precio_oferta).toLocaleString()}
            </span>
          </p>
        ) : (
          <p className="card-price">
            RD${Number(producto.precio).toLocaleString()}
          </p>
        )}

        {agotado ? (
          <>
            <p className="card-stock agotado-texto">❌ Agotado — Sin existencias</p>
            <button className="btn-disabled" disabled>Agotado</button>
          </>
        ) : (
          <>
            <p className="card-stock">
              ✅ Disponibles: {producto.stock}
              {enCarrito > 0 ? ` (en carrito: ${enCarrito})` : ''}
            </p>
            <div className="card-buy-row">
              <div className="qty-selector" onClick={(e) => e.stopPropagation()}>
                <button type="button" onClick={() => setCantidad((c) => Math.max(1, c - 1))}>−</button>
                <span>{cantidad}</span>
                <button type="button" onClick={() => setCantidad((c) => Math.min(stockDisponible, c + 1))}>+</button>
              </div>
              <button className="btn-add" onClick={handleAgregar}>Agregar</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
