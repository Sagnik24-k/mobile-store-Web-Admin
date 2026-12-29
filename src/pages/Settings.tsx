import { Settings2 } from "lucide-react";
import { call, type ShopSettings } from "../api-client/index.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button, Loaded, Notice, PageTitle, Panel, TextField, fieldErrors } from "../components/kit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useSettings } from "../lib/brand";
import { api } from "../lib/session";
import { RepairSettingsForm } from "./RepairSettings";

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
const groups: [string, string, Key[]][] = [
  ["Look", "Colors of this portal and the staff app.", ["brand_color", "accent_color"]],
  ["Region", "Used for dates and to check mobile numbers.", ["timezone", "country_code", "mobile_digits", "mobile_first_digits"]],
  [
    "Login security",
    "How long logins last and when they are blocked.",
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
    onSuccess: (saved) => {
      cache.setQueryData(["settings"], saved);
      toast.success("Settings saved.");
    },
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
      {groups.map(([title, description, keys]) => (
        <Panel key={title} title={title} description={description}>
          <div className="grid items-end gap-5 sm:grid-cols-2">
            {keys.map((key) => (
              <TextField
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
      </div>
    </form>
  );
}

export function Settings() {
  const settings = useSettings();
  return (
    <div className="max-w-4xl">
      <PageTitle icon={Settings2} hue="orange" description="These apply to the whole shop.">Settings</PageTitle>
      <Tabs defaultValue="repairs" className="gap-5">
        <TabsList>
          <TabsTrigger value="repairs">Repairs and fees</TabsTrigger>
          <TabsTrigger value="shop">Look and security</TabsTrigger>
        </TabsList>
        <TabsContent value="repairs">
          <RepairSettingsForm />
        </TabsContent>
        <TabsContent value="shop">
          <Loaded query={settings}>{(data) => <SettingsForm settings={data} />}</Loaded>
        </TabsContent>
      </Tabs>
    </div>
  );
}
