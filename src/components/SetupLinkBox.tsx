import { Check, Copy, Link2, MessageCircle } from "lucide-react";
import { useState } from "react";
import type { SetupLink } from "@/api-client/index.ts";
import { Button } from "@/components/kit";
import { useDateTime, useSettings } from "@/lib/brand";

type Props = { link: SetupLink; employee: { name: string; mobile: string; employee_code: string } };

/** Shown once: the server keeps only a hash of the link. */
export function SetupLinkBox({ link, employee }: Props) {
  const [copied, setCopied] = useState<boolean | null>(null);
  const { data: settings } = useSettings();
  const dateTime = useDateTime();
  const message = `Hello ${employee.name}, your employee ID is ${employee.employee_code}. Set your password here: ${link.url}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopied(true);
    } catch {
      setCopied(false); // Not allowed outside HTTPS and localhost. The link can be selected instead.
    }
  }

  return (
    <div className="flex gap-4 rounded-xl border border-primary/30 bg-card p-5 shadow-card" role="status">
      <span className="hidden size-10 shrink-0 place-items-center rounded-lg bg-info-soft text-info-ink sm:grid">
        <Link2 className="size-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h2 className="font-semibold tracking-tight">Send this link to {employee.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            They use it to set their own password. It works once, until {dateTime(link.expires_at)}. It is not shown
            again, but you can create a new one at any time.
          </p>
        </div>
        <p className="rounded-lg bg-muted p-3 font-mono text-sm break-all select-all">{link.url}</p>
        <div className="flex flex-wrap items-center gap-2">
          {settings && (
            <Button asChild>
              <a
                target="_blank"
                rel="noreferrer"
                href={`https://wa.me/${settings.country_code}${employee.mobile}?text=${encodeURIComponent(message)}`}
              >
                <MessageCircle /> Send on WhatsApp
              </a>
            </Button>
          )}
          <Button variant="outline" onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy link"}
          </Button>
          {copied === false && (
            <span className="text-sm text-muted-foreground">Select the link above to copy it.</span>
          )}
        </div>
      </div>
    </div>
  );
}
