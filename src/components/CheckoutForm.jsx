import { useState } from 'react'
import { useCart } from '../context/CartContext.jsx'
import { supabase } from '../lib/supabaseClient.js'
import { openWhatsApp } from '../utils/whatsapp.js'

export default function CheckoutForm({ onDone }) {
  const { cart, total, clearCart } = useCart()
  const [nombre, setNombre] = useState('')
  const [telefono, setTelefono] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!nombre.trim() || !telefono.trim()) return
    setEnviando(true)

    try {
      const { data: pedido, error } = await supabase
        .from('pedidos')
        .insert({
          cliente_nombre: nombre.trim(),
          cliente_telefono: telefono.trim(),
          total: Number(total),
          estado: 'pendiente',
        })
        .select()
        .single()

      if (error) throw error

      const { error: detalleError } = await supabase.from('detalle_pedidos').insert(
        cart.map((i) => ({
          pedido_id: pedido.id,
          producto_id: i.id,
          cantidad: i.cantidad,
          precio_unitario: Number(i.precio),
        }))
      )

      if (detalleError) throw detalleError

      for (const item of cart) {
        const { data: prod } = await supabase
          .from('productos')
          .select('stock')
          .eq('id', item.id)
          .single()

        if (prod) {
          const nuevoStock = Math.max(0, Number(prod.stock) - item.cantidad)
          await supabase
            .from('productos')
            .update({
              stock: nuevoStock,
              agotado: nuevoStock === 0,
            })
            .eq('id', item.id)
        }
      }

      const carritoConDatos = cart.map((i) => ({
        ...i,
        marca: i.marca || 'Genérica',
        categoria: i.categoria || 'Tecnología',
      }))

      openWhatsApp(carritoConDatos, { nombre: nombre.trim(), telefono: `${telefono.trim()} (WhatsApp)` })

      clearCart()
      onDone()
    } catch (err) {
      console.error(err)
      alert('No se pudo guardar el pedido: ' + (err?.message || 'Intenta de nuevo.'))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="checkout-resumen">
      <h4>Resumen de tu pedido</h4>

      <ul className="checkout-items">
        {cart.map((item) => (
          <li key={item.id} className="checkout-item">
            <div className="checkout-thumb">
              {item.imagen_url ? (
                <img src={item.imagen_url} alt={item.nombre} />
              ) : (
                <span>💻</span>
              )}
            </div>
            <div className="checkout-item-info">
              <strong>{item.nombre}</strong>
              <span>{item.marca ? `${item.marca} · ` : ''}{item.cantidad} x RD${Number(item.precio).toLocaleString()}</span>
            </div>
            <strong className="checkout-item-subtotal">
              RD${(Number(item.precio) * item.cantidad).toLocaleString()}
            </strong>
          </li>
        ))}
      </ul>

      <div className="checkout-total-row">
        <span>Total</span>
        <strong>RD${Number(total).toLocaleString()}</strong>
      </div>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <input
          placeholder="Tu nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />
        <input
          placeholder="Tu WhatsApp"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          required
        />
        <button type="submit" className="btn-checkout" disabled={enviando}>
          {enviando ? 'Enviando...' : 'Confirmar y abrir WhatsApp'}
        </button>
      </form>
    </div>
  )
}
