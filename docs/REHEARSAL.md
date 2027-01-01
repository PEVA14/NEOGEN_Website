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

| #   | What to do                                                                         | What should happen                                                                                                       |
| --- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1   | Two products, promotions box **ticked**, standard shipping, cardholder `APRO`      | Paid. Two emails: the customer's and "new order". In `/ops`, the label is bought by itself and "Aceptó" lists promotions |
| 2   | One product, box **not** ticked, cardholder `OTHE`, then pay again as `APRO`       | The reason for the decline is clear; the second try works; one order, charged once; no promotions in "Aceptó"            |
| 3   | Cardholder `CONT`                                                                  | "Estamos confirmando tu pago"; stock is held; no "paid" email                                                            |
| 4   | `APRO` with **priority** shipping                                                  | The total goes up by exactly the difference shown                                                                        |
| 5   | `APRO`, then cancel with refund in `/ops` before shipping                          | Refund confirmed by Mercado Pago, stock back, cancellation email                                                         |
| 6   | Follow order 1 to delivered: prepare, pack, ship, "Actualizar desde la paquetería" | Each step shows on "Rastrear mi pedido"; the shipping email arrives                                                      |
| 7   | Set one product to zero in `/ops/inventario`                                       | "Agotado" in the shop within 5 minutes; checkout removes it if it was in the bag                                         |
| 8   | "Rastrear mi pedido" with a wrong email                                            | No order is shown, and nothing says whether it exists                                                                    |
| 9   | Order in English                                                                   | The whole purchase and the emails are in English                                                                         |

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

### What is left (E2)

The round of 2026-12-21 covered the panel as it was. The checkout and the
panel's refund, label and address paths changed on 2026-12-31 and 2027-01-01
(`PROJECT_STATE.md` §8cl, §8cn), so these are still to do on `cdd0b08` or later:

- [x] **A.** Order 2's missing half: promotions box **not** ticked, in Spanish. Passed on `NG-MYCPKZ5Z-ACW`: "Aceptó" lists the Terms and research use, no promotions.
- [ ] **A2.** The wait after the address since `22a8172` (§8cn), not yet measured against Skydropx. It needs the address step of a new checkout, not a payment.
- [x] **B.** Passed on `NG-MYCP9JJR-4BH`, an existing order: street number corrected in `/ops`, Skydropx's sandbox confirmed the old label cancelled (`3160827165`), and a new one was quoted and bought (`2523421320`). The history names the field changed and who did it.
- [x] **C.** Order 5, passed on the same order after B: cancelled, $2,816 refunded and confirmed by Mercado Pago, both emails sent (cancellation and refund). By design the label is a separate step: the panel asked for it under "Necesita tu ayuda", and it then read "Cancelado" with nothing pending.
- [ ] **C2.** Stock coming back after a cancellation, on a counted product. Order 5's products were not counted.
- [ ] **D.** A refund **without** cancelling: the label is marked for cancellation and the order stays in "Necesitan tu ayuda". **Blocked:** on `NG-MXWWIUM2-J9Y` (paid 2026-12-21, $4,244) Mercado Pago answered 422 to the refund, twice; the refund of the same day's order (case C) answered 201. The reason is unknown: the adapter reads the error's code only on a 409, so neither the log nor the panel has it, and the panel invites a retry that failed the same way. The order is still paid and its label live. The code is now kept and shown (`OPERATIONS.md` §9a): once that change is on staging, send this refund once more and read the code under "Pago".
- [ ] **E.** Order 6: one order followed to delivered, with the shipping email.
- [ ] **F.** Order 7: "Agotado" with stock at zero, then put the count back.
- [ ] **G.** Order 8: the lookup with a wrong email.
- [x] **H.** `NG-MYCPKZ5Z-ACW` (`CONT`): **does not close.** "Consultar a Mercado Pago", pressed twice two hours later, asked for the cancellation and Mercado Pago refused it (`payment.expiry_refused`). Its documentation allows cancelling only in `action_required`; this order is `processing` / `in_process` there (answer 409). Nothing was lost: no charge, no change to the order. See `LAUNCH_PLAN.md` D12.

**Seen on the way, 2027-01-01.** One `security.rate_limit_unavailable` (rule
`ops-login`) on Preview at 03:54, the panel's first sign-in after a pause. It
came 5.0 s after the request began to use the database, which is the
connection limit in `server/db/postgres.ts`. Likely cause, not proved: Neon was
waking from its pause. Sign-in worked; only that attempt went uncounted. To
settle before launch with Neon's plan (`LAUNCH_PLAN.md` C6).
