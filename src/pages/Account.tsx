import { call } from "../api-client/index.ts";
import { useMutation } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Button, Notice, PageTitle, Panel, TextField, fieldErrors, Person } from "../components/kit";
import { toast } from "sonner";
import { api, useMe } from "../lib/session";

export function Account() {
  const me = useMe();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const change = useMutation({
    mutationFn: () =>
      call(api.POST("/api/v1/auth/change-password", { body: { current_password: current, new_password: next } })),
    onSuccess: () => {
      setCurrent("");
      setNext("");
      toast.success("Password changed. Your other devices were signed out.");
    },
  });
  const errors = fieldErrors(change.error);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    change.mutate();
  };
  return (
    <>
      <PageTitle>My account</PageTitle>
      <div className="max-w-md space-y-5">
        <Panel>
          <div className="flex items-center gap-4">
            <Person name={me.name} size="lg" />
            <div>
              <p className="text-base font-semibold tracking-tight">{me.name}</p>
              <p className="text-muted-foreground">
                {me.employee_code} · {me.roles.join(", ")}
              </p>
            </div>
          </div>
        </Panel>
        <Panel title="Change password">
          <form className="space-y-5" onSubmit={submit}>
            <TextField
              label="Current password"
              type="password"
              autoComplete="current-password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              error={errors["current_password"]}
              required
            />
            <TextField
              label="New password"
              type="password"
              autoComplete="new-password"
              value={next}
              onChange={(e) => setNext(e.target.value)}
              error={errors["new_password"]}
              required
            />
            <Notice error={change.error} />
            <Button type="submit" busy={change.isPending}>
              Change password
            </Button>
          </form>
        </Panel>
      </div>
    </>
  );
}
