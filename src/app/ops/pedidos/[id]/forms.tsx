import { formatPhoneDisplay, MX_STATES } from "@/domain/checkout";
import { correctDeliveryAction, recordShipmentAction, trackingAction } from "@/server/ops/actions";

import { ConfirmSubmit, SheetActions, Submit } from "../../client";
import { Icon } from "../../Icon";
import styles from "../../ops.module.css";
import { Consequences, Effects } from "../../ui";

import type { IconName } from "../../Icon";
import type { Question } from "../../lifecycle";
import type { Consequence } from "../../ui";
import type { Order, Shipment } from "@/domain/order";

/**
 * AN ORDER'S FORMS — the pieces its page is built from. Every one posts to an
 * existing server action; none decides what is legal (the domain does).
 */

type Act = (form: FormData) => Promise<void>;

/** A form for one action on one order, with what it needs already filled in. */
export function OrderForm({
  action,
  order,
  fields = {},
  className,
  children,
}: {
  action: Act;
  order: Order;
  fields?: Record<string, string>;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <form action={action} className={className}>
      <input type="hidden" name="orderId" value={order.id} />
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      {children}
    </form>
  );
}

/** A `Question` as its button and its window. */
export function Ask({
  label,
  question,
  className,
  variant,
}: {
  label: React.ReactNode;
  question: Question;
  className: string;
  variant?: "quiet" | "danger";
}) {
  return (
    <ConfirmSubmit
      label={label}
      title={question.title}
      confirm={question.button}
      className={className}
      variant={variant}
    >
      <ul>
        {question.effects.map((effect) => (
          <li key={effect}>{effect}</li>
        ))}
      </ul>
    </ConfirmSubmit>
  );
}

/** ONE ACTION, SELF-EXPLAINED: the button, then what it does. */
export function ActionRow({
  action,
  order,
  fields,
  label,
  icon,
  effects,
  variant = "quiet",
}: {
  action: Act;
  order: Order;
  fields?: Record<string, string>;
  label: string;
  icon?: IconName;
  effects?: Parameters<typeof Effects>[0]["items"];
  variant?: "primary" | "quiet";
}) {
  return (
    <OrderForm action={action} order={order} fields={fields} className={styles.actionRow}>
      <Submit className={styles.button} variant={variant === "primary" ? undefined : variant}>
        {icon ? <Icon name={icon} /> : null}
        {label}
      </Submit>
      {effects ? <Effects items={effects} /> : null}
    </OrderForm>
  );
}

/** What a large option says: a picture of it, its name, and what it does. */
export function OptionFace({
  icon,
  title,
  hint,
  tone,
}: {
  icon: IconName;
  title: string;
  hint: string;
  tone?: "danger";
}) {
  return (
    <>
      <span className={styles.badge} data-tone={tone}>
        <Icon name={icon} />
      </span>
      <span className={styles.optionText}>
        <span className={styles.optionTitle}>{title}</span>
        <span className={styles.optionHint}>{hint}</span>
      </span>
    </>
  );
}

/** "¿Por qué?", with every reason in sight. The first one is the usual one. */
export function Reasons({ options }: { options: readonly (readonly [string, string])[] }) {
  return (
    <fieldset className={styles.reasons}>
      <legend className={styles.labelText}>¿Por qué?</legend>
      {options.map(([value, label], i) => (
        <label key={value} className={styles.reason}>
          <input type="radio" name="reason" value={value} defaultChecked={i === 0} />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

function TextField({
  name,
  label,
  value,
  ...input
}: {
  name: string;
  label: string;
  value?: string | null;
} & Omit<React.ComponentProps<"input">, "name" | "value" | "defaultValue" | "className">) {
  return (
    <label className={styles.label}>
      <span className={styles.labelText}>{label}</span>
      <input name={name} defaultValue={value ?? ""} className={styles.input} {...input} />
    </label>
  );
}

const QUIET: readonly Consequence[] = [
  { icon: "money", text: "No se mueve dinero." },
  { icon: "mail", text: "El cliente no recibe ningún aviso." },
];

/**
 * CORRECT THE ADDRESS OR THE CONTACT, until the parcel leaves. The server
 * validates with the same rules as checkout; the limits here only save a trip.
 */
export function CorrectionForm({ order, replacesLabel }: { order: Order; replacesLabel: boolean }) {
  const a = order.shipping;
  const c = order.contact;
  return (
    <OrderForm action={correctDeliveryAction} order={order} className={styles.form}>
      <h3 className={styles.formTitle}>¿A dónde se entrega?</h3>
      <div className={styles.formRow}>
        <TextField
          name="recipient"
          label="Quién recibe"
          value={a.recipient}
          maxLength={120}
          required
        />
        <TextField name="street" label="Calle" value={a.street} maxLength={160} required />
        <TextField
          name="numeroExterior"
          label="Número exterior"
          value={a.numeroExterior}
          maxLength={20}
          required
        />
        <TextField
          name="numeroInterior"
          label="Número interior (opcional)"
          value={a.numeroInterior}
          maxLength={20}
        />
        <TextField name="colonia" label="Colonia" value={a.colonia} maxLength={120} required />
        <TextField
          name="postalCode"
          label="Código postal"
          value={a.postalCode}
          inputMode="numeric"
          pattern="[0-9]{5}"
          title="5 dígitos"
          maxLength={5}
          required
        />
        <TextField name="city" label="Ciudad" value={a.city} maxLength={120} required />
        <label className={styles.label}>
          <span className={styles.labelText}>Estado</span>
          <select name="state" defaultValue={a.state} className={styles.select} required>
            {MX_STATES.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <TextField
        name="notes"
        label="Indicaciones para la entrega (opcional)"
        value={a.notes}
        maxLength={400}
      />
      <h3 className={styles.formTitle}>¿Cómo lo contactamos?</h3>
      <div className={styles.formRow}>
        <TextField name="name" label="Nombre" value={c.name} maxLength={120} required />
        <TextField
          name="phone"
          label="Teléfono"
          value={formatPhoneDisplay(c.phone)}
          type="tel"
          maxLength={40}
          required
        />
        <TextField
          name="email"
          label="Correo"
          value={c.email}
          type="email"
          maxLength={254}
          required
        />
      </div>
      <Consequences
        items={[
          { icon: "money", text: "El precio que pagó el cliente no cambia." },
          {
            icon: "mail",
            text: "No se le avisa. Si cambias el correo, los avisos que falten llegan al nuevo; los que ya salieron no se repiten, y el enlace del correo anterior deja de servir.",
          },
          { icon: "clock", text: "En el historial queda qué dato cambió y quién lo hizo." },
          ...(replacesLabel
            ? [
                {
                  icon: "label",
                  text: "Si cambias la dirección o el teléfono, la guía actual se cancela y hay que comprar otra.",
                } as const,
              ]
            : []),
        ]}
      />
      {replacesLabel ? (
        <label className={styles.check}>
          <input type="checkbox" name="replaceLabel" value="yes" required />
          Entiendo que la guía actual puede cancelarse
        </label>
      ) : null}
      <SheetActions label="Guardar los cambios" />
    </OrderForm>
  );
}

/** Carrier, number and link of a parcel already on record. */
export function TrackingForm({ order, shipment: s }: { order: Order; shipment: Shipment }) {
  return (
    <OrderForm
      action={trackingAction}
      order={order}
      fields={{ shipmentId: s.id }}
      className={styles.form}
    >
      <TextField name="carrier" label="Paquetería" value={s.carrier} maxLength={80} />
      <TextField
        name="trackingNumber"
        label="Número de rastreo"
        value={s.trackingNumber}
        maxLength={80}
      />
      <TextField
        name="trackingUrl"
        label="Enlace de rastreo (opcional)"
        value={s.trackingUrl}
        type="url"
        placeholder="https://"
      />
      <Consequences
        items={[
          {
            icon: "mail",
            text:
              s.shippedAt && !s.trackingNumber
                ? "El cliente recibe un correo con el número de rastreo."
                : "El cliente no recibe ningún aviso.",
          },
        ]}
      />
      <SheetActions label="Guardar el rastreo" />
    </OrderForm>
  );
}

/** A parcel NEOGEN arranged on its own. */
export function ShipmentForm({ order }: { order: Order }) {
  return (
    <OrderForm action={recordShipmentAction} order={order} className={styles.form}>
      <div className={styles.formRow}>
        <TextField name="carrier" label="Paquetería" maxLength={80} placeholder="p. ej. Estafeta" />
        <TextField name="trackingNumber" label="Número de rastreo" maxLength={80} />
        <TextField
          name="service"
          label="Servicio (opcional)"
          maxLength={80}
          placeholder="p. ej. Día siguiente"
        />
        <TextField
          name="trackingUrl"
          label="Enlace de rastreo (opcional)"
          type="url"
          placeholder="https://"
        />
      </div>
      <label className={styles.check}>
        <input type="checkbox" name="dispatched" value="yes" />
        La paquetería ya recogió el paquete
      </label>
      <Consequences
        items={[
          {
            icon: "mail",
            text: "Si marcas la casilla, se avisa al cliente que va en camino. Si no, lo confirmas después.",
          },
          { icon: "lock", text: "Con la casilla marcada, no se puede deshacer." },
        ]}
      />
      <SheetActions label="Registrar el envío" />
    </OrderForm>
  );
}

export { QUIET };
