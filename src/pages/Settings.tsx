import { call, type ShopSettings } from "../api-client/index.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button, Field, Loaded, Notice, PageTitle, Panel, fieldErrors } from "../components/ui";
import { useSettings } from "../lib/brand";
import { api } from "../lib/session";

type Key = keyof ShopSettings;

/** Labels only. Values and limits come from the server. Typed so that a new setting cannot be forgotten. */
const labels: Record<Key, string> = {
  brand_color: "Main color",
  accent_color: "Accent color",
  timezone: "Time zone",
  country_code: "Country calling code",
  mobile_digits: "Digits in a mobile number",
  mobile_first_digits: "Allowed first digits",
  password_min_length: "Shortest password allowed",
  login_max_failures: "Wrong passwords before a device is blocked",
  login_max_failures_all_devices: "Wrong passwords before all devices are blocked",
  login_block_minutes: "Minutes blocked",
  session_days: "Days before an unused device is signed out",
  setup_link_hours: "Hours a password link works",
};
const groups: [string, Key[]][] = [
  ["Look", ["brand_color", "accent_color"]],
  ["Region", ["timezone", "country_code", "mobile_digits", "mobile_first_digits"]],
  [
    "Login security",
    [
      "password_min_length",
      "login_max_failures",
      "login_max_failures_all_devices",
      "login_block_minutes",
      "session_days",
      "setup_link_hours",
    ],
  ],
];

function SettingsForm({ settings }: { settings: ShopSettings }) {
  const cache = useQueryClient();
  const [values, setValues] = useState(settings);
  const save = useMutation({
    mutationFn: () => {
      const changed = Object.entries(values).filter(([key, value]) => settings[key as Key] !== value);
      return call(api.PATCH("/api/v1/settings", { body: Object.fromEntries(changed) }));
    },
    onSuccess: (saved) => cache.setQueryData(["settings"], saved),
  });
  const errors = fieldErrors(save.error);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    save.mutate();
  };
  const type = (key: Key) =>
    key.endsWith("_color") ? "color" : typeof settings[key] === "number" ? "number" : "text";
  return (
    <form className="space-y-5" onSubmit={submit}>
      {groups.map(([title, keys]) => (
        <Panel key={title} title={title}>
          <div className="grid items-end gap-4 sm:grid-cols-2">
            {keys.map((key) => (
              <Field
                key={key}
                label={labels[key]}
                type={type(key)}
                value={values[key]}
                error={errors[key]}
                required
                onChange={(event) =>
                  setValues({
                    ...values,
                    [key]: type(key) === "number" ? event.target.valueAsNumber || "" : event.target.value,
                  })
                }
              />
            ))}
          </div>
        </Panel>
      ))}
      <Notice error={save.error} />
      <div className="flex items-center gap-3">
        <Button type="submit" busy={save.isPending}>
          Save settings
        </Button>
        {save.isSuccess && (
          <span role="status" className="text-sm text-emerald-800">
            Settings saved.
          </span>
        )}
      </div>
    </form>
  );
}

export function Settings() {
  const settings = useSettings();
  return (
    <>
      <PageTitle>Settings</PageTitle>
      <Loaded query={settings}>{(data) => <SettingsForm settings={data} />}</Loaded>
    </>
  );
}
