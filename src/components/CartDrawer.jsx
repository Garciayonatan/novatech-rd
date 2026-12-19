import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import CheckoutForm from './CheckoutForm.jsx'

export default function CartDrawer({ onClose }) {
  const { cart, updateQuantity, removeFromCart, total, clearCart, aviso } = useCart()
  const [checkout, setCheckout] = useState(false)

  return (
    <div className="drawer-overlay" onClick={onClose}>
      <div className="drawer" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-head">
          <h3>Tu carrito</h3>
          <button className="drawer-close" onClick={onClose} aria-label="Cerrar">✕</button>
        </div>

        {aviso && <div className="drawer-aviso">{aviso}</div>}

        {cart.length === 0 ? (
          <div className="empty-box">
            <p className="empty">Tu carrito está vacío.</p>
            <button className="btn-seguir" onClick={onClose}>Seguir comprando</button>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {cart.map((item) => {
                const subtotal = Number(item.precio) * item.cantidad
                return (
                  <li key={item.id} className="cart-item">
                    <div className="cart-thumb">
                      {item.imagen_url ? (
                        <img src={item.imagen_url} alt={item.nombre} />
                      ) : (
                        <span>💻</span>
                      )}
                    </div>

                    <div className="cart-item-info">
                      <strong>{item.nombre}</strong>
                      <span className="cart-unit-price">
                        RD${Number(item.precio).toLocaleString()} c/u
                      </span>

                      <div className="qty">
                        <button type="button" onClick={() => updateQuantity(item.id, item.cantidad - 1)}>−</button>
                        <span>{item.cantidad}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, item.cantidad + 1)}>+</button>
                      </div>
                    </div>

                    <div className="cart-item-right">
                      <span className="subtotal">RD${subtotal.toLocaleString()}</span>
                      <button type="button" className="remove" onClick={() => removeFromCart(item.id)}>🗑</button>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="cart-total">
              <span>Total</span>
              <strong>RD${Number(total).toLocaleString()}</strong>
            </div>

            {!checkout ? (
              <button className="btn-checkout" onClick={() => setCheckout(true)}>
                Comprar por WhatsApp
              </button>
            ) : (
              <CheckoutForm onDone={() => { clearCart(); onClose() }} />
            )}
          </>
        )}
      </div>
    </div>
  )
}
