const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'
const WHATSAPP_NUMBER = '8098674702'

export function buildWhatsAppMessage(cart, cliente) {
  const lineas = cart.map((i, index) => {
    const subtotal = Number(i.precio) * i.cantidad
    const marca = i.marca ? ` | Marca: ${i.marca}` : ''
    const categoria = i.categoria ? ` | Categoría: ${i.categoria}` : ''
    const descripcion = i.descripcion ? `\n   📝 ${i.descripcion}` : ''
    return `${index + 1}. *${i.nombre}*${marca}${categoria}${descripcion}\n   Cantidad: ${i.cantidad} x RD$${Number(i.precio).toLocaleString()} = *RD$${subtotal.toLocaleString()}*`
  })

  const total = cart.reduce((s, i) => s + Number(i.precio) * i.cantidad, 0)

  const msg = `🛒 *NUEVO PEDIDO — ${STORE_NAME}*

Hola, quiero realizar este pedido:

${lineas.join('\n\n')}

━━━━━━━━━━━━━━━━━━
💰 *TOTAL A PAGAR: RD$${total.toLocaleString()}*
━━━━━━━━━━━━━━━━━━

👤 *Cliente:* ${cliente.nombre}
📞 *WhatsApp:* ${cliente.telefono}

¿Está disponible?`

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
}

export function openWhatsApp(cart, cliente) {
  const url = buildWhatsAppMessage(cart, cliente)
  window.open(url, '_blank')
}
