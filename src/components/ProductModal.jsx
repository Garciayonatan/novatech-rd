import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'

export default function ProductModal({ producto, onClose }) {
  const { addToCart, mostrarAviso } = useCart()
  const [cantidad, setCantidad] = useState(1)

  if (!producto) return null

  const agotado = producto.agotado || Number(producto.stock) <= 0
  const precioFinal =
    producto.en_oferta && producto.precio_oferta
      ? Number(producto.precio_oferta)
      : Number(producto.precio)

  function handleAgregar() {
    if (agotado) return
    addToCart({ ...producto, precio: precioFinal }, cantidad)
    mostrarAviso(`✅ ${producto.nombre} agregado al carrito (${cantidad})`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-product" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-img">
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

        <div className="modal-info">
          <span className="card-cat">{producto.categoria}</span>
          <h2>{producto.nombre}</h2>

          <div className="modal-meta">
            {producto.marca && <span><strong>Marca:</strong> {producto.marca}</span>}
            {producto.modelo && <span><strong>Modelo:</strong> {producto.modelo}</span>}
            {producto.numero_serie && <span><strong>No. Serie:</strong> {producto.numero_serie}</span>}
          </div>

          {producto.descripcion && (
            <p className="modal-desc">{producto.descripcion}</p>
          )}

          {producto.en_oferta && producto.precio_oferta ? (
            <p className="modal-price">
              <span className="precio-tachado">
                RD${Number(producto.precio).toLocaleString()}
              </span>
              <span className="precio-oferta">
                RD${Number(producto.precio_oferta).toLocaleString()}
              </span>
            </p>
          ) : (
            <p className="modal-price">
              RD${Number(producto.precio).toLocaleString()}
            </p>
          )}

          {agotado ? (
            <p className="card-stock agotado-texto">❌ Producto agotado — Sin existencias</p>
          ) : (
            <p className="card-stock">✅ Disponibles: {producto.stock}</p>
          )}

          {producto.atributos && Object.keys(producto.atributos).length > 0 && (
            <ul className="modal-attrs">
              {producto.atributos.ram && <li><strong>RAM:</strong> {producto.atributos.ram}</li>}
              {producto.atributos.almacenamiento && <li><strong>Almacenamiento:</strong> {producto.atributos.almacenamiento}</li>}
              {producto.atributos.conexion && <li><strong>Conexión:</strong> {producto.atributos.conexion}</li>}
              {producto.atributos.capacidad && <li><strong>Capacidad:</strong> {producto.atributos.capacidad}</li>}
              {producto.atributos.tamano && <li><strong>Tamaño:</strong> {producto.atributos.tamano}"</li>}
            </ul>
          )}

          {agotado ? (
            <button className="btn-disabled" disabled>Agotado</button>
          ) : (
            <div className="modal-buy-row">
              <div className="qty-selector">
                <button type="button" onClick={() => setCantidad((c) => Math.max(1, c - 1))}>−</button>
                <span>{cantidad}</span>
                <button type="button" onClick={() => setCantidad((c) => Math.min(Number(producto.stock), c + 1))}>+</button>
              </div>
              <button className="btn-add" onClick={handleAgregar}>Agregar al carrito</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
