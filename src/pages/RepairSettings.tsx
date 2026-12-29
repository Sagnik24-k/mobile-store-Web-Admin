import { Pencil, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { call } from "@/api-client/index.ts";
import { Action, ActionForm, useActionErrors } from "@/components/Action";
import { TextArea } from "@/components/fields";
import { Button, Loaded, Notice, Panel, Status, TextField, fieldErrors } from "@/components/kit";
import { CheckRow } from "@/components/PermissionChecks";
import { useFormat } from "@/lib/format";
import { fromPaise, toPaise, useDeviceClasses, useRepairSettings, useSave, type DeviceClass, type RepairSettings } from "@/lib/live";
import { api } from "@/lib/session";

type Key = keyof RepairSettings;

/** Labels only. Values and limits come from the server. Typed so that a new setting cannot be forgotten. */
const labels: Record<Key, string> = {
  contact_phone: "Phone number for customers",
  contact_whatsapp: "WhatsApp number, with country code",
  contact_address: "Address",
  opening_hours: "Opening hours",
  promised_days: "Days until the promised date",
  reception_discount_percent: "Largest discount by reception, in percent",
  warranty_days: "Days of warranty (0 for none)",
  brands: "Brands",
  problems: "Problems",
  accessories: "Things left with the phone",
  photo_sides: "Photos to take",
  checklist: "Points to test after a repair",
  job_prefix: "Letters before job numbers",
  receipt_prefix: "Letters before receipt numbers",
  locale: "Language and number style",
  currency: "Currency",
};
const groups: [string, string, Key[]][] = [
  ["Contact", "Printed on job cards and receipts, and shown on the customer's tracking page.", ["contact_phone", "contact_whatsapp", "contact_address", "opening_hours"]],
  ["Rules", "Used when a phone is received, priced and delivered.", ["promised_days", "reception_discount_percent", "warranty_days"]],
  ["Lists", "One entry per line, in the order they should appear.", ["brands", "problems", "accessories", "photo_sides", "checklist"]],
  ["Numbers and money", "", ["job_prefix", "receipt_prefix", "locale", "currency"]],
];

const asText = (value: RepairSettings[Key]) => (Array.isArray(value) ? value.join("\n") : String(value));
function fromText(old: RepairSettings[Key], text: string) {
  if (Array.isArray(old)) return [...new Set(text.split("\n").map((line) => line.trim()).filter(Boolean))];
  return typeof old === "number" ? Number(text) : text;
}

function SettingsForm({ settings }: { settings: RepairSettings }) {
  const keys = Object.keys(labels) as Key[];
  const [texts, setTexts] = useState(() => Object.fromEntries(keys.map((key) => [key, asText(settings[key])])) as Record<Key, string>);
  const save = useSave();
  const errors = fieldErrors(save.error);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const changed = keys.filter((key) => texts[key] !== asText(settings[key]));
    const body = Object.fromEntries(changed.map((key) => [key, fromText(settings[key], texts[key])]));
    save.mutate({ run: () => call(api.PATCH("/api/v1/repair-settings", { body })), message: "Settings saved." });
  };
  return (
    <form className="space-y-5" onSubmit={submit}>
      {groups.map(([title, description, list]) => (
        <Panel key={title} title={title} description={description}>
          <div className="grid items-start gap-5 sm:grid-cols-2">
            {list.map((key) => {
              const shared = { label: labels[key], value: texts[key], error: errors[key] };
              const set = (text: string) => setTexts({ ...texts, [key]: text });
              return Array.isArray(settings[key]) ? (
                <TextArea key={key} rows={7} {...shared} onChange={(event) => set(event.target.value)} />
              ) : (
                <TextField key={key} type={typeof settings[key] === "number" ? "number" : "text"} {...shared} onChange={(event) => set(event.target.value)} />
              );
            })}
          </div>
        </Panel>
      ))}
      <Notice error={save.error} />
      <Button type="submit" busy={save.isPending}>
        Save settings
      </Button>
    </form>
  );
}

function ClassForm({ item }: { item?: DeviceClass }) {
  const [values, setValues] = useState({
    name: item?.name ?? "",
    description: item?.description ?? "",
    fee: item ? fromPaise(item.fee_paise) : "",
    active: item?.active ?? true,
  });
  const fee = toPaise(values.fee);
  const errors = useActionErrors();
  const body = { name: values.name, description: values.description, active: values.active, fee_paise: fee ?? 0 };
  return (
    <ActionForm
      submit="Save"
      message="Device class saved."
      ready={!!values.name.trim() && fee !== null}
      run={() =>
        item
          ? call(api.PUT("/api/v1/device-classes/{class_id}", { params: { path: { class_id: item.id } }, body }))
          : call(api.POST("/api/v1/device-classes", { body }))
      }
    >
      <TextField label="Name" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} error={errors.name} />
      <TextField
        label="Which phones?"
        placeholder="Value of the phone"
        value={values.description}
        onChange={(event) => setValues({ ...values, description: event.target.value })}
        error={errors.description}
      />
      <TextField label="Registration fee" inputMode="decimal" value={values.fee} onChange={(event) => setValues({ ...values, fee: event.target.value })} error={errors.fee_paise} />
      <CheckRow checked={values.active} onChange={(active) => setValues({ ...values, active })}>
        Can be chosen for new phones
      </CheckRow>
    </ActionForm>
  );
}

function Classes() {
  const { paise } = useFormat();
  const classes = useDeviceClasses();
  return (
    <Panel
      title="Device classes and registration fees"
      description="Paid once per phone. Phones that are already registered keep the fee they paid."
      action={
        <Action icon={Plus} variant="outline" size="sm" label="Add class" title="Add a device class">
          <ClassForm />
        </Action>
      }
      flush
    >
      <Loaded query={classes}>
        {(list) => (
          <ul className="divide-y">
            {list.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <span className="min-w-40 flex-1">
                  <span className="block font-medium">{item.name}</span>
                  <span className="block text-xs text-muted-foreground">{item.description}</span>
                </span>
                {!item.active && <Status tone="neutral">Not used</Status>}
                <span className="font-semibold tabular-nums">{paise(item.fee_paise)}</span>
                <Action icon={Pencil} variant="ghost" size="sm" label="Edit" title={`Edit ${item.name}`}>
                  <ClassForm item={item} />
                </Action>
              </li>
            ))}
          </ul>
        )}
      </Loaded>
    </Panel>
  );
}

export function RepairSettingsForm() {
  const settings = useRepairSettings();
  return (
    <div className="space-y-5">
      <Classes />
      <Loaded query={settings}>{(data) => <SettingsForm settings={data} />}</Loaded>
    </div>
  );
}
