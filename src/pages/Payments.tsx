import { useQuery } from "@tanstack/react-query";
import { Banknote, CreditCard, QrCode, Wallet, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { call } from "@/api-client/index.ts";
import { DataTable } from "@/components/DataTable";
import { Figure, Figures } from "@/components/figures";
import { SelectField } from "@/components/fields";
import { EmptyState, HueBadge, Loaded, PageTitle, Person, Status, TextField } from "@/components/kit";
import { PaymentButtons, signed } from "@/components/PaymentList";
import { paymentPurpose } from "@/components/papers";
import { useFormat } from "@/lib/format";
import type { Hue } from "@/lib/hues";
import { paymentModes, type PaymentMode } from "@/lib/job";
import { REFRESH, paths } from "@/lib/live";
import { api, useCan } from "@/lib/session";

const modeHues: Record<PaymentMode, Hue> = { CASH: "blue", UPI: "amber", CARD: "teal" };
const modeIcons: Record<PaymentMode, LucideIcon> = { CASH: Banknote, UPI: QrCode, CARD: CreditCard };
const ANY = "any";

export function Payments() {
  const can = useCan();
  const { paise, dateTime } = useFormat();
  const [filter, setFilter] = useState({ mode: ANY, from_day: "", to_day: "" });
  const [page, setPage] = useState(1);
  const change = (next: Partial<typeof filter>) => {
    setFilter({ ...filter, ...next });
    setPage(1);
  };
  const query = {
    page,
    mode: filter.mode === ANY ? undefined : (filter.mode as PaymentMode),
    from_day: filter.from_day || undefined,
    to_day: filter.to_day || undefined,
  };
  const payments = useQuery({
    queryKey: ["payments", query],
    queryFn: () => call(api.GET("/api/v1/payments", { params: { query } })),
    placeholderData: (previous) => previous,
    refetchInterval: REFRESH,
  });
  return (
    <>
      <PageTitle icon={Wallet} hue="green" description={can("finance.view") ? "All money from customers." : "The money you took yourself."}>
        Payments
      </PageTitle>
      <Loaded query={payments}>
        {(data) => (
          <div className="space-y-6">
            <Figures>
              <Figure
                label="Collected"
                value={paise(Object.values(data.collected_paise).reduce((sum, amount) => sum + amount, 0))}
                note={`${data.total} entries`}
                icon={Wallet}
                hue="violet"
              />
              {(Object.keys(paymentModes) as PaymentMode[]).map((mode) => (
                <Figure key={mode} label={paymentModes[mode]} value={paise(data.collected_paise[mode] ?? 0)} icon={modeIcons[mode]} hue={modeHues[mode]} />
              ))}
            </Figures>
            <DataTable
              rows={data.items}
              rowKey={(row) => row.id}
              filters={
                <div className="grid w-full grid-cols-2 items-end gap-3 sm:w-auto sm:grid-cols-[10rem_10rem_10rem]">
                  <TextField label="From" type="date" value={filter.from_day} onChange={(event) => change({ from_day: event.target.value })} />
                  <TextField label="To" type="date" value={filter.to_day} onChange={(event) => change({ to_day: event.target.value })} />
                  <SelectField
                    label="Paid by"
                    value={filter.mode}
                    onChange={(mode) => change({ mode })}
                    options={[{ value: ANY, label: "Any" }, ...Object.entries(paymentModes).map(([value, label]) => ({ value, label }))]}
                  />
                </div>
              }
              paging={{ page, onPage: setPage, total: data.total, pageSize: data.page_size }}
              empty={<EmptyState icon={Wallet} title="No payments here" />}
              columns={[
                {
                  header: "Customer",
                  sort: (row) => row.customer.name,
                  cell: (row) => (
                    <span className="flex items-center gap-3">
                      <Person name={row.customer.name} />
                      <span className="block max-w-32 sm:max-w-56">
                        <span className="block truncate font-medium">{row.customer.name}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {row.job_id ? (
                            <Link to={`${paths.jobs}/${row.job_id}`} className="underline underline-offset-2">
                              {paymentPurpose(row)}
                            </Link>
                          ) : (
                            paymentPurpose(row)
                          )}{" "}
                          · {row.receipt_number}
                        </span>
                      </span>
                    </span>
                  ),
                },
                { header: "When", sort: (row) => row.at, cell: (row) => dateTime(row.at), wide: true },
                {
                  header: "Paid by",
                  sort: (row) => row.mode,
                  cell: (row) => (
                    <span className="block">
                      <HueBadge hue={modeHues[row.mode]}>{paymentModes[row.mode]}</HueBadge>
                      {row.reference && <span className="mt-0.5 block max-w-32 truncate text-xs text-muted-foreground">{row.reference}</span>}
                    </span>
                  ),
                  wide: true,
                },
                { header: "Taken by", cell: (row) => row.employee.name, wide: true },
                {
                  header: "Amount",
                  align: "right",
                  sort: signed,
                  cell: (row) =>
                    row.voided_at ? (
                      <span title={row.void_reason ?? undefined}>
                        <span className="text-muted-foreground line-through">{paise(signed(row))}</span> <Status tone="neutral">Voided</Status>
                      </span>
                    ) : (
                      paise(signed(row))
                    ),
                },
                { header: "Receipt", align: "right", cell: (row) => <PaymentButtons payment={row} />, wide: true },
              ]}
            />
          </div>
        )}
      </Loaded>
    </>
  );
}
