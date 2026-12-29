import { Ban, Printer } from "lucide-react";
import { useState } from "react";
import { call } from "@/api-client/index.ts";
import { Action, ActionForm, useActionErrors } from "@/components/Action";
import { TextArea } from "@/components/fields";
import { Button } from "@/components/kit";
import { Receipt, paymentPurpose, usePrint } from "@/components/papers";
import { useFormat } from "@/lib/format";
import { paymentModes } from "@/lib/job";
import type { Payment } from "@/lib/live";
import { api, useCan } from "@/lib/session";

function VoidForm({ payment }: { payment: Payment }) {
  const [reason, setReason] = useState("");
  const errors = useActionErrors();
  return (
    <ActionForm
      submit="Void payment"
      danger
      message="Payment voided."
      ready={reason.trim().length >= 3}
      run={() => call(api.POST("/api/v1/payments/{payment_id}/void", { params: { path: { payment_id: payment.id } }, body: { reason } }))}
    >
      <TextArea label="What was wrong?" value={reason} onChange={(event) => setReason(event.target.value)} error={errors.reason} />
    </ActionForm>
  );
}

export function PaymentButtons({ payment, purpose }: { payment: Payment; purpose?: string }) {
  const can = useCan();
  const { paper, print } = usePrint();
  const { paise } = useFormat();
  return (
    <span className="inline-flex gap-1">
      <Button variant="ghost" size="sm" aria-label={`Print receipt ${payment.receipt_number}`} onClick={() => print(<Receipt payment={payment} purpose={purpose} />)}>
        <Printer />
      </Button>
      {can("payment.void") && !payment.voided_at && (
        <Action
          icon={Ban}
          variant="ghost"
          size="sm"
          label="Void"
          title={`Void ${payment.receipt_number}, ${paise(payment.amount_paise)}?`}
          text="For a typing mistake. It stays in the books, marked as voided. Money you really gave back is a refund."
        >
          <VoidForm payment={payment} />
        </Action>
      )}
      {paper}
    </span>
  );
}

/** Minus for money given back. */
export const signed = (payment: Payment) => (payment.kind === "REFUND" ? -payment.amount_paise : payment.amount_paise);

export function PaymentList({ payments, purpose }: { payments: Payment[]; purpose?: string }) {
  const { paise, dateTime } = useFormat();
  return (
    <ul className="divide-y">
      {payments.map((payment) => (
        <li key={payment.id} className="flex flex-wrap items-center justify-between gap-x-3 py-2">
          <span className={payment.voided_at ? "text-muted-foreground line-through" : ""}>
            <span className="font-medium tabular-nums">{paise(signed(payment))}</span> {paymentModes[payment.mode]}
            <span className="block text-xs text-muted-foreground">
              {payment.receipt_number} · {payment.kind === "REFUND" ? `${paymentPurpose(payment)} · ` : ""}
              {dateTime(payment.at)}
            </span>
          </span>
          <PaymentButtons payment={payment} purpose={purpose} />
        </li>
      ))}
    </ul>
  );
}
