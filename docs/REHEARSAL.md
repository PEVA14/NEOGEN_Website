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
