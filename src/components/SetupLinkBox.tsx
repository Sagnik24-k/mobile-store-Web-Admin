import type { SetupLink } from "../api-client/index.ts";
import { useState } from "react";
import { useDateTime, useSettings } from "../lib/brand";
import { Button, buttonClass } from "./ui";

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
    <div className="space-y-3 rounded-lg border-2 border-accent bg-white p-5" role="status">
      <h2 className="font-semibold">Send this link to {employee.name}</h2>
      <p className="text-sm text-slate-600">
        They use it to set their own password. It works once, until {dateTime(link.expires_at)}. It is not shown
        again, but you can create a new one at any time.
      </p>
      <p className="rounded bg-slate-100 p-3 font-mono text-sm break-all select-all">{link.url}</p>
      <div className="flex flex-wrap items-center gap-2">
        {settings && (
          <a
            className={buttonClass("primary")}
            target="_blank"
            rel="noreferrer"
            href={`https://wa.me/${settings.country_code}${employee.mobile}?text=${encodeURIComponent(message)}`}
          >
            Send on WhatsApp
          </a>
        )}
        <Button look="plain" onClick={copy}>
          {copied ? "Copied" : "Copy link"}
        </Button>
        {copied === false && <span className="text-sm text-slate-600">Select the link above to copy it.</span>}
      </div>
    </div>
  );
}
