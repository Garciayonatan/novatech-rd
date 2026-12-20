
const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'

// 👇 Número del dueño en formato internacional RD (1 + 10 dígitos)
const WHATSAPP_NUMBER_RAW = import.meta.env.VITE_WHATSAPP_NUMBER || '18098674702'

function normalizarNumero(numero) {
  // Quitar todo lo que no sea dígito
  let limpio = String(numero).replace(/\D/g, '')

  // Si tiene 10 dígitos (ej. 8098674702), agregar el 1 de RD
  if (limpio.length === 10) {
    limpio = '1' + limpio
  }

  // Si tiene 11 dígitos y empieza por 1 (ej. 18098674702), ya está bien
  return limpio
}

export function buildWhatsAppMessage(cart, cliente) {
  const numeroFinal = normalizarNumero(WHATSAPP_NUMBER_RAW)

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

  // Formato oficial de WhatsApp: https://wa.me/18098674702?text=...
  return `https://wa.me/${numeroFinal}?text=${encodeURIComponent(msg)}`
}

export function openWhatsApp(cart, cliente) {
  const url = buildWhatsAppMessage(cart, cliente)
  window.open(url, '_blank')
}
