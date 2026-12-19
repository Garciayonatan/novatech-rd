import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabaseClient.js'

const CartContext = createContext()

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('novatech_cart')) || []
    } catch {
      return []
    }
  })
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    localStorage.setItem('novatech_cart', JSON.stringify(cart))
  }, [cart])

  function mostrarAviso(texto) {
    setAviso(texto)
    setTimeout(() => setAviso(''), 2800)
  }

  async function addToCart(producto, cantidad = 1) {
    const cant = Number(cantidad) > 0 ? Number(cantidad) : 1

    // Consultar stock actualizado en Supabase
    const { data: fresco, error } = await supabase
      .from('productos')
      .select('stock, agotado')
      .eq('id', producto.id)
      .single()

    if (error || !fresco) {
      mostrarAviso('❌ No se pudo verificar el producto')
      return
    }

    const stockReal = fresco.agotado ? 0 : Number(fresco.stock || 0)
    if (stockReal <= 0) {
      mostrarAviso('❌ Este producto está agotado')
      return
    }

    const enCarrito = cart.find((i) => i.id === producto.id)?.cantidad || 0
    const totalDeseado = enCarrito + cant

    if (totalDeseado > stockReal) {
      mostrarAviso(`⚠️ Solo quedan ${stockReal} disponibles de este producto`)
      if (enCarrito >= stockReal) return
      cantidad = stockReal - enCarrito
    }

    setCart((prev) => {
      const existe = prev.find((i) => i.id === producto.id)
      if (existe) {
        return prev.map((i) =>
          i.id === producto.id
            ? { ...i, cantidad: Math.min(i.cantidad + cantidad, stockReal), stock: stockReal }
            : i
        )
      }
      return [...prev, { ...producto, cantidad: Math.min(cantidad, stockReal), stock: stockReal }]
    })

    mostrarAviso(`✅ ${producto.nombre} agregado al carrito (${cantidad})`)
  }

  function removeFromCart(id) {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }

  function updateQuantity(id, cantidad) {
    if (cantidad <= 0) return removeFromCart(id)
    setCart((prev) =>
      prev.map((i) => {
        if (i.id !== id) return i
        const maxStock = i.agotado ? 0 : Number(i.stock || 0)
        if (cantidad > maxStock) {
          mostrarAviso(`⚠️ Solo quedan ${maxStock} disponibles`)
          return { ...i, cantidad: maxStock }
        }
        return { ...i, cantidad }
      })
    )
  }

  function clearCart() {
    setCart([])
  }

  const total = cart.reduce((s, i) => s + Number(i.precio) * i.cantidad, 0)
  const count = cart.reduce((s, i) => s + i.cantidad, 0)

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, total, count, aviso, mostrarAviso }}
    >
      {children}
      {aviso && <div className="toast-aviso">{aviso}</div>}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
