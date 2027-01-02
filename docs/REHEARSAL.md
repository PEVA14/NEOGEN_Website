# Rehearsal on Preview

The full test before launch (`LAUNCH_PLAN.md` E2 and E3). Pablo places the
orders and uses the panel; Claude reads the logs, the code and the results, and
fixes what fails. No real money moves: Mercado Pago and Skydropx are in test
mode there.

## Before starting

- [ ] The version to test is on `staging` (Pablo pushes) and Vercel finished building it.
- [ ] Use the **branch address** (`neogen-website-git-staging-…vercel.app`), never the address of a single deployment.
- [ ] `EMAIL_REDIRECT_TO` is set on Preview, so every email goes to Pablo's inbox.

**Test card:** Mastercard `5474 9254 3267 0366`, CVV 123, expiry 11/30, one
instalment. The cardholder name decides the answer. Use an invented name and
phone with a real postal code.

## The orders

| #   | What to do                                                                         | What should happen                                                                                                                                                           |
| --- | ---------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Two products, promotions box **ticked**, standard shipping, cardholder `APRO`      | Paid. Two emails: the customer's and "new order". In `/ops`, the label is bought by itself and "Aceptó" lists promotions                                                     |
| 2   | One product, box **not** ticked, cardholder `OTHE`, then pay again as `APRO`       | The reason for the decline is clear; the second try works; one order, charged once; no promotions in "Aceptó"                                                                |
| 3   | Cardholder `CONT`                                                                  | "Estamos confirmando tu pago"; stock is held; no "paid" email                                                                                                                |
| 4   | `APRO` with **priority** shipping                                                  | The total goes up by exactly the difference shown                                                                                                                            |
| 5   | `APRO`, then cancel with refund in `/ops` before shipping                          | Refund confirmed by Mercado Pago, stock back, cancellation email                                                                                                             |
| 6   | Follow order 1 to delivered: prepare, pack, ship, "Actualizar desde la paquetería" | Each step shows on "Rastrear mi pedido"; the shipping email arrives                                                                                                          |
| 7   | Set one product to zero in `/ops/inventario`                                       | "Sobre pedido: llega en unas 2 semanas" in the shop within 5 minutes; it can be paid; in `/ops` the order says "Espera producto" and has no label until "Empezar a preparar" |
| 8   | "Rastrear mi pedido" with a wrong email                                            | No order is shown, and nothing says whether it exists                                                                                                                        |
| 9   | Order in English                                                                   | The whole purchase and the emails are in English                                                                                                                             |

Do at least one on a **real phone** and one in **Safari**: neither has been
tried with the new checkout. In each order, type in Mercado Pago's own card
fields: until now they have only been simulated on the new design.

## The restore drill

Proves that orders can be read back from an earlier moment. It never changes
`staging`: it makes a copy and reads that.

1. Pick two orders on `staging` and a moment between them. Neon's Free plan
   goes back 6 hours at most.
2. In Neon: **Branches > New branch**, parent `staging`, **Branch data and
   schema from a past point in time**, that moment, Auto-delete after 1 hour.
   Do not use **Backup & Restore**: that one replaces the branch's own data.
3. **Connect**, choose the new branch, copy its connection string.
4. `npm run db:restore-check -- <earlier order> <later order>` and paste it at
   the hidden prompt. It reads only. It passes when every order opens, the
   earlier one is there and the later one is not.
5. Delete the branch.

## Results

Full round on 2026-12-21 (`PROJECT_STATE.md` §8bx). After the checkout redesign
of 2026-12-31, two orders on `52e61c7` covered what had changed:

| Order             | Date       | What                                                                     | Result                                                                                                                |
| ----------------- | ---------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `NG-MYCP9JJR-4BH` | 2027-01-01 | Phone, English, promotions ticked, priority shipping, `OTHE` then `APRO` | Passed: one order, paid on the second try, two emails, label requested by itself, difference added correctly          |
| `NG-MYCPKZ5Z-ACW` | 2027-01-01 | Safari on a computer, Spanish, `CONT`                                    | Passed: "Estamos confirmando tu pago". Slow after the address: that step waits for Skydropx's live quote (up to 20 s) |

**Restore drill, 2027-01-01: passed.** A Neon branch of `staging` as it was at
02:04 (Mexico City) gave back 23 orders. Every one opened, `NG-MYCP9JJR-4BH`
(01:57) was there and `NG-MYCPKZ5Z-ACW` (02:06) was not.

### The last round (E2): passed 2027-01-01

The round of 2026-12-21 covered the panel as it was. The checkout and the
panel's refund, label and address paths changed on 2026-12-31 and 2027-01-01
(`PROJECT_STATE.md` §8cl, §8cn), so these were done on `cdd0b08` and `a6147c1`:

- [x] **A.** Order 2's missing half: promotions box **not** ticked, in Spanish. Passed on `NG-MYCPKZ5Z-ACW`: "Aceptó" lists the Terms and research use, no promotions.
- [x] **A2.** Passed on `NG-MYDIUO1Z-9U2` against Skydropx: 1.2 s from sending the address to seeing the delivery options. The early quote had started 27 s before, while the address was being typed.
- [x] **B.** Passed on `NG-MYCP9JJR-4BH`, an existing order: street number corrected in `/ops`, Skydropx's sandbox confirmed the old label cancelled (`3160827165`), and a new one was quoted and bought (`2523421320`). The history names the field changed and who did it.
- [x] **C.** Order 5, passed on the same order after B: cancelled, $2,816 refunded and confirmed by Mercado Pago, both emails sent (cancellation and refund). By design the label is a separate step: the panel asked for it under "Necesita tu ayuda", and it then read "Cancelado" with nothing pending.
- [x] **C2.** Passed on `NG-MYDIUO1Z-9U2`, with the refund of case D: the counted unit of `5-amino-1mq-10mg` was released and is for sale again.
- [x] **D.** A refund **without** cancelling: the label is marked for cancellation and the order stays in "Necesitan tu ayuda". Passed on `NG-MYDIUO1Z-9U2` (5-amino-1mq 10 mg, $1,299), refunded five minutes after paying: Mercado Pago answered 201, both emails were sent, and the panel asked for the label `794933820301` to be cancelled. **Not on `NG-MXWWIUM2-J9Y`:** repeated on `a6147c1`, Mercado Pago refused it a third time (422) and the panel now gives its code, `operation_not_available`. That code is not in its published refund errors for the Orders API. Another order of the same day, amount ($4,244) and payment type was refunded two minutes after paying; this one was first tried eleven days after. So age (or the test account's balance) is the suspect, not proved; the documentation allows 180 days. To ask Mercado Pago.
- [x] **E.** Passed on `NG-MXAW0EPN-MQ3`, an existing order that had no label: new label `794933820930`, prepared, packed, collected and delivered, each step moved by hand in `/ops` (the carrier's own updates were not part of it). The owner received both emails, shipped and delivered. Stock of `semaglutide-30mg` went from 12 to 11.
- [x] **F.** Passed with `5-amino-1mq-10mg`, whose only unit `NG-MYDIUO1Z-9U2` took: the product page said "Agotado" and refused the sale under two minutes after paying. Not tried: a bag that already held the unit when it sold out.
- [x] **G.** Order 8, passed: a real order with another email and an order that does not exist gave the same message; the right email showed it as delivered.
- [x] **H.** `NG-MYCPKZ5Z-ACW` (`CONT`): **does not close.** "Consultar a Mercado Pago", pressed twice two hours later, asked for the cancellation and Mercado Pago refused it (`payment.expiry_refused`). Its documentation allows cancelling only in `action_required`; this order is `processing` / `in_process` there (answer 409). Nothing was lost: no charge, no change to the order. See `LAUNCH_PLAN.md` D12.

**Found on the way, 2027-01-01 (`LAUNCH_PLAN.md` D17): a late label retry does not re-quote.**
`NG-MXAW0EPN-MQ3` (paid 2026-12-05, left without a label) was retried with its
original rate, 27 days old. Skydropx refused it, but not with `errors.rate_id`,
the only answer that starts a new quote (`OPERATIONS.md` had that as
UNVERIFIED), and the real answer was not kept: only `refused`. The panel had
promised "Si el precio venció, se cotiza de nuevo". Voiding that shipment and
buying again, which always re-quotes, worked for the same address and service
($114 then, $114 now), so the expired rate is the likely cause. Also
seen: the voided shipment still offered "Intentar comprar la guía otra vez".
Both fixed the same day (`PROJECT_STATE.md` §8ct).

**After the fix, on staging (`fc1c99d`):** a cancelled label of
`NG-MXWWIUM2-J9Y` was replaced: one new quote, one label (`3391923242`), no
errors in the log. The expired rate itself was not repeated against Skydropx:
no existing order has one, and a new order buys its label at once.

**With `main` merged in, on staging (`797ab76`):** "Consultar a Mercado Pago" on
`NG-MYCPKZ5Z-ACW` changed nothing, "Cancelar el pago pendiente" was refused and
said so, and "Anuncios" opened. The shop, Research and policy pages answer, and
the log has no errors of ours. While Vercel's login protects the site, the shop
cannot show an announcement: it asks for it without cookies, on purpose, and the
login page answers instead. It can be checked once the site is public.

**Order 7 and the approved policies, on staging (`025daa7`): passed.**
`NG-MYDSEM4S-5J1`, two vials of `5-amino-1mq-10mg` with one in stock, $2,598,
`APRO`. The owner saw the two weeks said before paying, both boxes required, and
both emails. The panel showed "Espera producto", "falta 1" and no label. With one
vial added in Inventario, "Empezar a preparar" bought exactly one label
(`794933841424`) and the stock read 2, all set aside. The order records
`terms` and `research-use` in version 1. No errors of ours in the log.

**Seen on the way, 2027-01-01.** One `security.rate_limit_unavailable` (rule
`ops-login`) on Preview at 03:54, the panel's first sign-in after a pause. It
came 5.0 s after the request began to use the database, which is the
connection limit in `server/db/postgres.ts`. Likely cause, not proved: Neon was
waking from its pause. Sign-in worked; only that attempt went uncounted. To
settle before launch with Neon's plan (`LAUNCH_PLAN.md` C6).

## The first real order, on the live site (2027-01-01)

`NG-MYDVX4R5-LIA`: one 3 ml Bac. Water, counted first so it sold with normal
shipping, $150, paid by the owner with a real card and refunded from `/ops`.

- **Reported by the owner:** the charge went through and the refund arrived.
- **Seen in the logs:** one label booked (03:53 UTC), two payment notices and two
  shipping notices, all answered 200, three actions on the order's panel page,
  no server errors and no email failures.
- **Not confirmed yet:** that both emails arrived, and that the label is
  cancelled in Skydropx.
- **Small, found here:** the browser blocked one image from
  `www.mercadopago.com.mx` on the payment step. The payment was not affected.
  `securityHeaders.ts` allows `*.mercadopago.com` only.
- **Before it, 03:30 UTC:** one page could not read the inventory
  (`inventory.sync_failed`) after about 5 seconds, which fits Neon waking from a
  pause. Scale to zero off on `main` is not confirmed.
