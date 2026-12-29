import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Clock, MapPin, MessageCircle, Phone, SearchX } from "lucide-react";
import createClient from "openapi-fetch";
import { useEffect } from "react";
import { ApiError, call, type components, type paths } from "@/api-client/index.ts";
import { ShopMark } from "@/components/AppShell";
import { Button, Confirm, EmptyState, Loaded, Notice } from "@/components/kit";
import { applyColors } from "@/lib/brand";
import { FormatProvider, useFormat } from "@/lib/format";
import { REFRESH } from "@/lib/live";
import { cn } from "@/lib/utils";

/*
 * The customer's private page. The secret in the address is the key, so there is no sign-in, and the address is
 * never logged or sent anywhere else. The server leaves out notes, IMEI, photos, costs and staff names.
 */

type Tracking = components["schemas"]["Tracking"];
type Status = Tracking["status"];
const open = createClient<paths>({ baseUrl: window.location.origin });

const steps: { label: string; statuses: Status[] }[] = [
  { label: "Phone received", statuses: ["RECEIVED"] },
  { label: "Inspection", statuses: ["EVALUATING"] },
  { label: "Preparing your price", statuses: ["ESTIMATED"] },
  { label: "Waiting for your answer", statuses: ["AWAITING_APPROVAL"] },
  { label: "Repairing", statuses: ["APPROVED", "WAITING_PARTS", "IN_REPAIR"] },
  { label: "Testing", statuses: ["TESTING"] },
  { label: "Ready to collect", statuses: ["READY"] },
  { label: "Delivered", statuses: ["DELIVERED"] },
];
const now: Partial<Record<Status, string>> = { APPROVED: "Repair starts soon", WAITING_PARTS: "Waiting for a part", CANCELLED: "Cancelled" };

function Repair({ repair, answer }: { repair: Tracking; answer: { send: (approve: boolean) => void; busy: boolean; error: unknown } }) {
  const { paise, longDate, dateTime, fullDate } = useFormat();
  const { estimate, shop, status } = repair;
  const current = steps.findIndex((step) => step.statuses.includes(status));
  const stopped = repair.outcome === "DECLINED" || repair.outcome === "UNREPAIRABLE";
  const reached = (step: (typeof steps)[number]) => repair.steps.findLast((item) => step.statuses.includes(item.status))?.at;
  // A stopped repair never comes to "Repairing", so that is not shown as if it did.
  const shown = steps.map((step, index) => ({ ...step, index })).filter((step) => !stopped || step.index >= 6 || reached(step));
  const asked = status === "AWAITING_APPROVAL" && estimate?.status === "SENT";
  const ready = status === "READY";
  const text = () => {
    if (status === "CANCELLED") return "Please ask the shop if you have questions.";
    if (status === "DELIVERED") return "Thank you for your visit.";
    if (ready) {
      const why = repair.outcome === "UNREPAIRABLE" ? "Sorry, it could not be repaired. " : repair.outcome === "DECLINED" ? "It was not repaired, as you wished. " : "";
      return `${why}Come and collect it. ${repair.due_paise > 0 ? `${paise(repair.due_paise)} to pay.` : "Nothing left to pay."}`;
    }
    return `Expected ${longDate(repair.promised_at)}`;
  };
  const facts: [string, string][] = [
    ...(repair.paid_paise > 0 ? ([["Paid so far", paise(repair.paid_paise)]] as [string, string][]) : []),
    ...(repair.due_paise > 0 ? ([["Still to pay", paise(repair.due_paise)]] as [string, string][]) : []),
    ...(repair.warranty_until ? ([["Warranty until", fullDate(repair.warranty_until)]] as [string, string][]) : []),
  ];
  const whatsapp = shop.whatsapp.replace(/\D/g, "");
  return (
    <main className="mx-auto max-w-xl space-y-5 px-5 py-8">
      <div>
        <p className="text-sm text-muted-foreground tabular-nums">Repair {repair.number}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{repair.device}</h1>
        <p className="mt-1 text-muted-foreground">{repair.problem}</p>
      </div>

      <div className={cn("rounded-2xl p-6 text-white", ready ? "bg-linear-to-br from-green-700 to-green-800" : "bg-hero")}>
        <p className="text-sm text-white/85">Right now</p>
        <p className="mt-1 text-2xl font-semibold tracking-tight">{now[status] ?? steps[current]?.label}</p>
        <p className="mt-3 flex items-start gap-2 text-sm text-white/90">
          <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
          {text()}
        </p>
      </div>

      {estimate && (
        <section className={cn("rounded-2xl border bg-card p-6 shadow-card", asked && "border-2 border-brand-accent")}>
          <h2 className="text-lg font-semibold tracking-tight">{asked ? "We need your answer" : "Repair price"}</h2>
          <dl className="mt-4 divide-y">
            {estimate.lines.map((line, index) => (
              <div key={index} className="flex justify-between gap-4 py-2.5">
                <dt>{line.label}</dt>
                <dd className="tabular-nums">{paise(line.price_paise)}</dd>
              </div>
            ))}
            {estimate.discount_paise > 0 && (
              <div className="flex justify-between gap-4 py-2.5">
                <dt>Discount</dt>
                <dd className="tabular-nums">−{paise(estimate.discount_paise)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4 py-3 text-lg font-semibold">
              <dt>Total</dt>
              <dd className="tabular-nums">{paise(estimate.total_paise)}</dd>
            </div>
          </dl>
          {asked ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
              <Confirm
                title={`Approve ${paise(estimate.total_paise)}?`}
                text="We start the repair as soon as you approve. You pay when you collect the phone."
                action="Yes, repair it"
                onConfirm={() => answer.send(true)}
              >
                <Button size="lg" busy={answer.busy}>
                  Approve repair
                </Button>
              </Confirm>
              <Confirm title="Decline this price?" text="We do not do this repair. The shop tells you what happens next." action="Decline" danger onConfirm={() => answer.send(false)}>
                <Button size="lg" variant="outline" disabled={answer.busy}>
                  Decline
                </Button>
              </Confirm>
            </div>
          ) : (
            estimate.status !== "SENT" && (
              <p className={cn("mt-3 text-sm font-medium", estimate.status === "DECLINED" ? "text-danger-ink" : "text-success-ink")}>
                {estimate.status === "DECLINED" ? "This price was declined." : "This price was approved."}
              </p>
            )
          )}
          {!!answer.error && (
            <div className="mt-4">
              <Notice error={answer.error} />
            </div>
          )}
        </section>
      )}

      {facts.length > 0 && (
        <dl className="divide-y rounded-2xl border bg-card px-6 py-3 shadow-card">
          {facts.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {status !== "CANCELLED" && (
        <section className="rounded-2xl border bg-card p-6 shadow-card">
          <h2 className="text-lg font-semibold tracking-tight">Progress</h2>
          <ol className="mt-5">
            {shown.map((step, place) => {
              const past = step.index < current;
              const here = step.index === current;
              const at = past || here ? reached(step) : undefined;
              return (
                <li key={step.label} className="relative flex gap-4 pb-6 last:pb-0" aria-current={here ? "step" : undefined}>
                  {place < shown.length - 1 && <span className={cn("absolute top-6 bottom-0 left-[11px] w-0.5", past ? "bg-primary" : "bg-border")} aria-hidden />}
                  <span
                    className={cn(
                      "z-10 grid size-6 shrink-0 place-items-center rounded-full border-2 bg-card",
                      past && "border-primary bg-primary text-primary-foreground",
                      here && "border-primary",
                    )}
                  >
                    {past && <Check className="size-3.5" aria-label="Done" />}
                    {here && <span className="size-2.5 rounded-full bg-primary" />}
                  </span>
                  <span className="flex flex-1 flex-wrap justify-between gap-x-4">
                    <span className={cn(here ? "font-semibold" : !past && "text-muted-foreground")}>{step.label}</span>
                    {at && <time className="text-sm text-muted-foreground">{dateTime(at)}</time>}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {(shop.address || shop.opening_hours || shop.phone || whatsapp) && (
        <section className="rounded-2xl border bg-card p-6 shadow-card">
          <h2 className="text-lg font-semibold tracking-tight">Questions?</h2>
          {(shop.address || shop.opening_hours) && (
            <p className="mt-2 flex gap-2 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                {shop.address && <span className="block">{shop.address}</span>}
                {shop.opening_hours}
              </span>
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            {shop.phone && (
              <Button asChild variant="outline">
                <a href={`tel:${shop.phone}`}>
                  <Phone /> Call the shop
                </a>
              </Button>
            )}
            {whatsapp && (
              <Button asChild variant="outline">
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">
                  <MessageCircle /> WhatsApp
                </a>
              </Button>
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export function Track({ token }: { token: string }) {
  const cache = useQueryClient();
  const repair = useQuery({
    queryKey: ["track"],
    queryFn: () => call(open.GET("/api/v1/public/track/{token}", { params: { path: { token } } })),
    refetchInterval: REFRESH,
  });
  const answer = useMutation({
    mutationFn: (approve: boolean) =>
      call(
        open.POST("/api/v1/public/estimates/{token}/respond", {
          params: { path: { token } },
          body: { estimate_id: repair.data!.estimate!.id, approve },
        }),
      ),
    onSuccess: (now) => cache.setQueryData(["track"], now),
    // The price may have changed while the customer was reading.
    onError: () => repair.refetch(),
  });
  const shop = repair.data?.shop;
  useEffect(() => {
    if (shop) applyColors(shop.brand_color, shop.accent_color);
  }, [shop]);
  if (repair.error instanceof ApiError && repair.error.status === 404) {
    return (
      <div className="grid min-h-dvh place-items-center bg-background">
        <EmptyState icon={SearchX} title="This link does not work">
          Check that you opened the whole link, or ask the shop to send it again.
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="min-h-dvh bg-background">
      {shop && (
        <header className="border-b bg-card">
          <div className="mx-auto flex h-16 max-w-xl items-center gap-3 px-5">
            <ShopMark name={shop.name} />
            <p className="font-semibold tracking-tight">{shop.name}</p>
          </div>
        </header>
      )}
      <Loaded query={repair}>
        {(data) => (
          <FormatProvider value={data.shop}>
            <Repair repair={data} answer={{ send: answer.mutate, busy: answer.isPending, error: answer.error }} />
          </FormatProvider>
        )}
      </Loaded>
    </div>
  );
}
