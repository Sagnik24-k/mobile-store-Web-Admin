import { createContext, use, type ReactNode } from "react";

/** How this shop writes money, dates and numbers. Comes from the shop's settings, never from the code. */
export type ShopFormat = { locale: string; currency: string; timezone: string };

const FormatContext = createContext<ShopFormat | null>(null);

export function FormatProvider({ value, children }: { value: ShopFormat; children: ReactNode }) {
  return <FormatContext value={value}>{children}</FormatContext>;
}

export function useFormat() {
  const shop = use(FormatContext);
  if (!shop) throw new Error("useFormat needs a FormatProvider");
  const { locale, currency, timezone: timeZone } = shop;
  const on = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(locale, { ...options, timeZone });
    return (value: string) => format.format(new Date(value));
  };
  const whole = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
  const exact = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
  const money = (value: number) => (Number.isInteger(value) ? whole : exact).format(value);
  const short = new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact" });
  const dayKey = on({ dateStyle: "short" });
  return {
    locale,
    money,
    /** Amounts from the server are whole paise. */
    paise: (value: number) => money(value / 100),
    moneyShort: (value: number) => short.format(value),
    date: on({ day: "numeric", month: "short" }),
    longDate: on({ weekday: "long", day: "numeric", month: "long" }),
    time: on({ timeStyle: "short" }),
    fullDate: on({ day: "numeric", month: "short", year: "numeric" }),
    dateTime: on({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }),
    isToday: (value: string) => dayKey(value) === dayKey(new Date().toISOString()),
  };
}
