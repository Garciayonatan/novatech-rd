const STORE_NAME = import.meta.env.VITE_STORE_NAME || 'NovaTech RD'
const WHATSAPP_NUMBER_RAW = '18098674702'

function normalizarNumero(numero) {
  let limpio = String(numero).replace(/\D/g, '')
  if (limpio.length === 10) limpio = '1' + limpio
  return limpio
}

export function buildWhatsAppMessage(cart, cliente) {
  const numeroFinal = normalizarNumero(WHATSAPP_NUMBER_RAW)

  const lineas = cart.map((i, index) => {
    const subtotal = Number(i.precio) * i.cantidad
    const marca = i.marca ? ` | Marca: ${i.marca}` : ''
    const modelo = i.modelo ? ` | Modelo: ${i.modelo}` : ''
    const serie = i.numero_serie ? ` | No. Serie: ${i.numero_serie}` : ''
    const categoria = i.categoria ? ` | Categoría: ${i.categoria}` : ''
    const descripcion = i.descripcion ? `\n   📝 ${i.descripcion}` : ''
    return `${index + 1}. *${i.nombre}*${marca}${modelo}${serie}${categoria}${descripcion}\n   Cantidad: ${i.cantidad} x RD$${Number(i.precio).toLocaleString()} = *RD$${subtotal.toLocaleString()}*`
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

  return `https://wa.me/${numeroFinal}?text=${encodeURIComponent(msg)}`
}

export function openWhatsApp(cart, cliente) {
  const url = buildWhatsAppMessage(cart, cliente)
  window.open(url, '_blank')
}
