import { useMutation } from "@tanstack/react-query";
import { CircleCheck, ClipboardList, PackageCheck, ScanSearch, Smartphone, Wrench } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { ShopMark } from "@/components/AppShell";
import { ThemeMenu } from "@/components/ThemeMenu";
import { Button, Notice, TextField } from "@/components/kit";
import { saveShopCode, savedShopCode, useShopProfile } from "@/lib/brand";
import { session } from "@/lib/session";

const journey = [
  { icon: Smartphone, label: "Received at the counter" },
  { icon: ScanSearch, label: "Inspected by a technician" },
  { icon: ClipboardList, label: "Quote approved by the customer" },
  { icon: Wrench, label: "Repaired" },
  { icon: CircleCheck, label: "Tested" },
  { icon: PackageCheck, label: "Handed back" },
];

/** Frame of the pages outside the login: the work on the left, one task on the right. */
export function DoorPage({ title, shopName, children }: { title: string; shopName?: string; children: ReactNode }) {
  const name = shopName ?? __APP_NAME__;
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-hero p-12 text-white lg:flex xl:p-16">
        <p className="text-sm font-medium text-white/70">{__APP_NAME__}</p>
        <div>
          <p className="max-w-md text-4xl leading-[1.15] font-semibold tracking-tight text-balance">
            Know where every phone is, from the counter and back.
          </p>
          <ol className="mt-12">
            {journey.map(({ icon: Icon, label }, index) => (
              <li key={label} className="relative flex items-center gap-4 pb-6 last:pb-0">
                {index < journey.length - 1 && (
                  <span className="absolute top-9 bottom-0 left-[17px] w-px bg-white/15" aria-hidden />
                )}
                <span
                  className={`grid size-9 place-items-center rounded-full ${
                    index === journey.length - 1 ? "bg-brand-accent text-navy" : "bg-white/10 text-white"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="text-[15px] text-white/85">{label}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="text-sm text-white/60">For staff only</p>
      </aside>
      <main className="relative grid place-items-center p-6">
        <div className="absolute top-6 right-6">
          <ThemeMenu />
        </div>
        <div className="w-full max-w-sm">
          <div className="mb-10 flex items-center gap-3">
            <ShopMark name={name} />
            <p className="font-semibold tracking-tight">{name}</p>
          </div>
          <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

const browserName = () => {
  const agent = navigator.userAgent;
  const browser = [
    ["Edg/", "Edge"],
    ["Firefox/", "Firefox"],
    ["Chrome/", "Chrome"],
    ["Safari/", "Safari"],
  ].find(([mark]) => agent.includes(mark!))?.[1];
  const system = ["Windows", "Android", "iPhone", "Mac", "Linux"].find((name) => agent.includes(name));
  return [browser ?? "Browser", system].filter(Boolean).join(" on ");
};

export function SignIn() {
  const [shopCode, setShopCode] = useState(savedShopCode);
  const [editShop, setEditShop] = useState(shopCode === "");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const profile = useShopProfile(editShop ? "" : shopCode);
  const signIn = useMutation({
    mutationFn: async () => {
      await session.signIn(shopCode, identifier, password, browserName());
      saveShopCode(shopCode);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    signIn.mutate();
  };
  return (
    <DoorPage title="Staff sign in" shopName={profile?.name}>
      <form className="space-y-5" onSubmit={submit}>
        {editShop ? (
          <TextField
            label="Shop code"
            value={shopCode}
            onChange={(e) => setShopCode(e.target.value.toUpperCase())}
            autoComplete="organization"
            required
          />
        ) : (
          <div className="flex h-11 items-center justify-between rounded-lg bg-secondary pr-1 pl-3 text-sm">
            <span>
              Shop code <strong className="font-semibold">{shopCode}</strong>
            </span>
            <Button variant="ghost" size="sm" onClick={() => setEditShop(true)}>
              Change
            </Button>
          </div>
        )}
        <TextField
          label="Employee ID, mobile or email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          required
        />
        <TextField
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Notice error={signIn.error} />
        <Button type="submit" size="lg" className="w-full" busy={signIn.isPending}>
          Sign in
        </Button>
        <p className="text-sm text-muted-foreground">Forgot your password? Ask the shop owner for a new link.</p>
      </form>
    </DoorPage>
  );
}
