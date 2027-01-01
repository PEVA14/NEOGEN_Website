/**
 * SIMULATED CARD FIELDS — not Mercado Pago's.
 *
 * Served by the review proxy in place of Mercado Pago's SDK, so the payment
 * step can be reviewed without an account, a card or a request leaving this
 * machine. It answers the same calls the page makes (`bricks().create`), draws
 * fields roughly where theirs go, in the colours the page asks for, and lets
 * the reviewer choose what the "bank" answers. The fields cannot be typed in.
 *
 * ?sim=sin-campos  the card form cannot load      ?sim=cargando  it never ends
 */
(() => {
  const en = document.documentElement.lang.startsWith("en");
  const t = en
    ? {
        aviso: "Simulation. These fields are not Mercado Pago's and accept no card.",
        banco: "The bank will answer",
        numero: "Card number",
        fecha: "Expiry date",
        codigo: "Security code",
        titular: "Cardholder name as shown on the card",
        correo: "Email",
      }
    : {
        aviso: "Simulación. Estos campos no son los de Mercado Pago y no aceptan tarjetas.",
        banco: "El banco responderá",
        numero: "Número de tarjeta",
        fecha: "Fecha de vencimiento",
        codigo: "Código de seguridad",
        titular: "Nombre del titular como aparece en la tarjeta",
        correo: "E-mail",
      };
  const resultados = en
    ? [
        ["aprobado", "Approved"],
        ["luego", "Processing, then approved"],
        ["procesando", "Still processing"],
        ["pendiente", "Pending"],
        ["fondos", "Declined: insufficient funds"],
        ["datos", "Declined: card details"],
        ["llamar", "Declined: call the bank"],
        ["emisor", "Declined by the issuer"],
        ["caido", "No answer"],
      ]
    : [
        ["aprobado", "Aprobado"],
        ["luego", "En proceso y luego aprobado"],
        ["procesando", "Sigue en proceso"],
        ["pendiente", "Pendiente"],
        ["fondos", "Rechazado: fondos insuficientes"],
        ["datos", "Rechazado: datos de la tarjeta"],
        ["llamar", "Rechazado: llamar al banco"],
        ["emisor", "Rechazado por el emisor"],
        ["caido", "Sin respuesta"],
      ];
  const modo = new URLSearchParams(location.search).get("sim");

  window.MercadoPago = class {
    bricks() {
      return {
        create: async (_tipo, id, { customization, callbacks }) => {
          const caja = document.getElementById(id);
          if (modo === "cargando") return { unmount() {} };
          await new Promise((r) => setTimeout(r, 700));
          if (modo === "sin-campos") {
            callbacks.onError({ type: "critical" });
            return { unmount() {} };
          }
          const v = customization.visual.style.customVariables;
          const form = document.createElement("form");
          form.noValidate = true;
          form.dataset.simulado = "";
          form.innerHTML = `
            <style>
              [data-simulado]{display:grid;gap:18px;padding:${v.formPadding ?? 0};background:${v.formBackgroundColor};color:${v.textPrimaryColor};font:16px/1.4 inherit}
              [data-simulado] .dos{display:grid;grid-template-columns:1fr 1fr;gap:16px}
              [data-simulado] label{display:grid;gap:6px;font-size:14px;color:${v.textPrimaryColor}}
              [data-simulado] input,[data-simulado] select{inline-size:100%;min-block-size:48px;padding:${v.inputVerticalPadding} ${v.inputHorizontalPadding};border:1px solid ${v.outlineSecondaryColor};border-radius:${v.borderRadiusMedium ?? 0};background:${v.inputBackgroundColor};color:${v.textPrimaryColor};font:inherit;font-size:16px}
              [data-simulado] input{color:${v.textSecondaryColor}}
              [data-simulado] :is(input,select):focus-visible{outline:none;border-color:${v.baseColor};box-shadow:${v.inputFocusedBoxShadow}}
              [data-simulado] .aviso{margin:0;padding:12px 14px;border:1px dashed ${v.outlineSecondaryColor};border-radius:${v.borderRadiusMedium ?? 0};display:grid;gap:10px;font-size:14px}
              [data-simulado] button{min-block-size:52px;border:0;border-radius:${v.borderRadiusMedium ?? 0};background:${v.baseColor};color:${v.buttonTextColor};font:600 16px/1 inherit;cursor:pointer}
              [data-simulado] button:hover{background:${v.baseColorFirstVariant}}
              [data-simulado] button:disabled{opacity:.6;cursor:progress}
            </style>
            <div class="aviso"><span>${t.aviso}</span>
              <label>${t.banco}<select data-resultado>${resultados
                .map(([k, n]) => `<option value="${k}">${n}</option>`)
                .join("")}</select></label>
            </div>
            <label>${t.numero}<input readonly value="0000 0000 0000 0000"></label>
            <div class="dos"><label>${t.fecha}<input readonly value="00/00"></label><label>${t.codigo}<input readonly value="000"></label></div>
            <label>${t.titular}<input readonly value="PRUEBA"></label>
            <label>${t.correo}<input readonly value="prueba@example.com"></label>
            <button type="submit">${customization.visual.texts.formSubmit}</button>`;
          form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const boton = form.querySelector("button");
            boton.disabled = true;
            await callbacks.onSubmit(
              {
                token: `sim-${form.querySelector("[data-resultado]").value}-${Math.random().toString(36).slice(2, 12)}`,
                payment_method_id: "visa",
                installments: 1,
                payer: {},
              },
              { paymentTypeId: "credit_card" },
            );
            boton.disabled = false;
          });
          caja?.replaceChildren(form);
          callbacks.onReady();
          return { unmount: () => form.remove() };
        },
      };
    }
  };
})();
