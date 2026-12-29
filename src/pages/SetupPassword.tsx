import { call } from "../api-client/index.ts";
import createClient from "openapi-fetch";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import type { paths } from "../api-client/index.ts";
import { Button, Notice, TextField, fieldErrors } from "../components/kit";
import { saveShopCode } from "../lib/brand";
import { DoorPage } from "./SignIn";

const publicApi = createClient<paths>({ baseUrl: window.location.origin });

export function SetupPassword() {
  // Everything after '#' stays in the browser and never reaches a server log.
  const [token] = useState(() => window.location.hash.slice(1));
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const setup = useMutation({
    mutationFn: () => call(publicApi.POST("/api/v1/auth/setup-password", { body: { token, password } })),
    onSuccess: (done) => {
      saveShopCode(done.shop_code);
      window.history.replaceState(null, "", window.location.pathname);
    },
  });
  const submit = (event: FormEvent) => {
    event.preventDefault();
    setMismatch(password !== repeat);
    if (password === repeat) setup.mutate();
  };

  if (setup.data) {
    return (
      <DoorPage title="Password saved" shopName={setup.data.shop_name}>
        <p>
          Sign in to the app or here with shop code <strong>{setup.data.shop_code}</strong> and employee ID{" "}
          <strong>{setup.data.employee_code}</strong>.
        </p>
        <Button asChild size="lg" className="mt-6 w-full">
          <a href="/">Sign in here</a>
        </Button>
      </DoorPage>
    );
  }
  return (
    <DoorPage title="Set your password">
      <form className="space-y-5" onSubmit={submit}>
        <TextField
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          error={fieldErrors(setup.error)["password"]}
          required
        />
        <TextField
          label="Repeat password"
          type="password"
          value={repeat}
          onChange={(e) => setRepeat(e.target.value)}
          autoComplete="new-password"
          error={mismatch ? "The two passwords are different." : undefined}
          required
        />
        <Notice error={setup.error} />
        <Button type="submit" size="lg" className="w-full" busy={setup.isPending}>
          Save password
        </Button>
      </form>
    </DoorPage>
  );
}
