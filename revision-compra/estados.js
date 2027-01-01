/** Every state the hub shows, and where the simulator puts it. */
const borrador = (resto) => `/__sim/borrador?paso=${resto}`;
const pedido = (estado, ver) => `/__sim/pedido?estado=${estado}${ver ? `&ver=${ver}` : ""}`;

export const ESTADOS = [
  { id: "bolsa", nombre: "Bag", ruta: "/__sim/bolsa?bolsa=reta:1,glow:1,bpc:2" },
  {
    id: "bolsa-larga",
    nombre: "Bag con muchos productos",
    ruta: "/__sim/bolsa?bolsa=reta:1,glow:2,bpc:5,sema:1,largo:3,agua:1",
  },
  { id: "bolsa-vacia", nombre: "Bag vacía", ruta: "/__sim/bolsa?caso=vacia" },
  { id: "contacto", nombre: "Contacto", ruta: borrador("contact") },
  { id: "direccion", nombre: "Dirección", ruta: borrador("shipping") },
  { id: "entrega", nombre: "Entrega", ruta: borrador("delivery") },
  { id: "sin-cobertura", nombre: "Entrega: sin cobertura", ruta: borrador("delivery&cp=00002") },
  { id: "falla", nombre: "Entrega: falla del servicio", ruta: borrador("delivery&cp=00003") },
  {
    id: "retirada",
    nombre: "Entrega: servicio retirado",
    ruta: borrador("delivery&aviso=retirada"),
  },
  { id: "revision", nombre: "Revisión", ruta: borrador("review") },
  { id: "ajustes", nombre: "Revisión: cambió un precio", ruta: borrador("review&aviso=ajustes") },
  { id: "pago", nombre: "Pago listo", ruta: pedido("listo", "pago") },
  { id: "rechazado", nombre: "Pago rechazado", ruta: pedido("rechazado", "pago") },
  { id: "procesando", nombre: "Confirmación: procesando", ruta: pedido("procesando") },
  { id: "pendiente", nombre: "Confirmación: pendiente", ruta: pedido("pendiente") },
  { id: "pagado", nombre: "Confirmación: pagado", ruta: pedido("pagado") },
  { id: "preparando", nombre: "Pedido: en preparación", ruta: pedido("preparando", "pedido") },
  { id: "camino", nombre: "Pedido: en camino", ruta: pedido("camino", "pedido") },
  { id: "intento", nombre: "Pedido: intento de entrega", ruta: pedido("intento", "pedido") },
  { id: "entregado", nombre: "Pedido: entregado", ruta: pedido("entregado", "pedido") },
  { id: "devuelto", nombre: "Pedido: devuelto", ruta: pedido("devuelto", "pedido") },
  { id: "cancelado", nombre: "Pedido: cancelado", ruta: pedido("cancelado", "pedido") },
  { id: "reembolsado", nombre: "Pedido: reembolsado", ruta: pedido("reembolsado", "pedido") },
  { id: "disputa", nombre: "Pedido: en disputa", ruta: pedido("disputa", "pedido") },
  { id: "no-encontrado", nombre: "Pedido no encontrado", ruta: pedido("pagado", "pedido&ajeno=1") },
  { id: "rastrear", nombre: "Rastrear", ruta: "/es/rastrear" },
];
