import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button, Field, Notice } from "../components/ui";
import { saveShopCode, savedShopCode, useShopProfile } from "../lib/brand";
import { session } from "../lib/session";

export function DoorPage({ title, shopName, children }: { title: string; shopName?: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-brand p-4">
      <div className="w-full max-w-sm rounded-xl border-t-4 border-accent bg-white p-7">
        <p className="text-sm font-medium text-slate-600">{shopName ?? __APP_NAME__}</p>
        <h1 className="mt-1 mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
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
      <form className="space-y-4" onSubmit={submit}>
        {editShop ? (
          <Field
            label="Shop code"
            value={shopCode}
            onChange={(e) => setShopCode(e.target.value.toUpperCase())}
            autoComplete="organization"
            required
          />
        ) : (
          <p className="text-sm text-slate-600">
            Shop code {shopCode}{" "}
            <button type="button" className="min-h-8 underline" onClick={() => setEditShop(true)}>
              Change
            </button>
          </p>
        )}
        <Field
          label="Employee ID, mobile or email"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          autoComplete="username"
          required
        />
        <Field
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
        />
        <Notice error={signIn.error} />
        <Button type="submit" className="w-full" busy={signIn.isPending}>
          Sign in
        </Button>
        <p className="text-sm text-slate-600">Forgot your password? Ask the shop owner for a new link.</p>
      </form>
    </DoorPage>
  );
}
