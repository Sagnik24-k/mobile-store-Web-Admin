import { ArrowDownRight, ArrowRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Cell, Pie, PieChart } from "recharts";
import { IconTile } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { hues, type Hue } from "@/lib/hues";
import { cn } from "@/lib/utils";

/* What dashboards are made of. */

type FigureProps = {
  label: string;
  value: string | number;
  note?: string;
  icon: LucideIcon;
  hue: Hue;
  to?: string;
  /** Difference to the period before. Only shown when there is one. */
  change?: number;
  /** Small bars of the days before, oldest first. */
  trend?: number[];
};

/** One headline number. */
export function Figure({ label, value, note, icon, hue, to, change, trend }: FigureProps) {
  const top = Math.max(1, ...(trend ?? []));
  const Arrow = (change ?? 0) > 0 ? ArrowUpRight : ArrowDownRight;
  const box = cn(
    "relative block overflow-hidden rounded-2xl border bg-card p-4 shadow-card sm:p-5",
    to && "transition hover:-translate-y-0.5 hover:border-ring/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
  );
  const inside = (
    <>
      <span className={cn("absolute inset-x-0 top-0 h-1", hues[hue].solid)} aria-hidden />
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <IconTile icon={icon} hue={hue} className="size-10" />
      </span>
      <span className="mt-1 flex items-end justify-between gap-3">
        <span className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</span>
        {trend && (
          <span className="hidden h-9 items-end gap-[3px] sm:flex" aria-hidden>
            {trend.map((amount, index) => (
              <span
                key={index}
                className={cn("w-1.5 rounded-t-[2px]", hues[hue].solid, index < trend.length - 1 && "opacity-40")}
                style={{ height: `${Math.max(6, (amount / top) * 100)}%` }}
              />
            ))}
          </span>
        )}
      </span>
      {note && (
        <span className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
          {!!change && <Arrow className="size-3.5 shrink-0" aria-hidden />}
          {note}
        </span>
      )}
    </>
  );
  return to ? (
    <Link to={to} className={box}>
      {inside}
    </Link>
  ) : (
    <div className={box}>{inside}</div>
  );
}

export const Figures = ({ children }: { children: ReactNode }) => (
  <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{children}</div>
);

/** Colored band at the top of a dashboard: who, when, and what they do most. */
export function Hero({ title, text, children }: { title: string; text: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-hero mb-6 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 rounded-2xl px-6 py-5 text-white shadow-raised md:px-7 md:py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[1.75rem]">{title}</h1>
        <p className="mt-1.5 text-sm text-white/85">{text}</p>
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </section>
  );
}

/** Button on the hero. The first one is the main action. */
export function HeroAction({ to, icon: Icon, main, children }: { to: string; icon: LucideIcon; main?: boolean; children: string }) {
  return (
    <Button
      asChild
      className={main ? "bg-white text-slate-900 hover:bg-white/90" : "bg-white/15 text-white hover:bg-white/25"}
    >
      <Link to={to}>
        <Icon /> {children}
      </Link>
    </Button>
  );
}

export type Slice = { label: string; value: number; color: string };

/** Parts of a whole, with the total in the middle. The list beside it carries names and numbers. */
export function Donut({
  slices,
  total,
  caption,
  show = String,
}: {
  slices: Slice[];
  total: string | number;
  caption: string;
  show?: (value: number) => string;
}) {
  const sum = slices.reduce((all, slice) => all + slice.value, 0);
  const filled = slices.filter((slice) => slice.value > 0);
  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative">
        <ChartContainer config={{}} className="size-44">
          <PieChart>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  hideLabel
                  formatter={(value, name) => (
                    <span className="flex w-full justify-between gap-4">
                      <span className="text-muted-foreground">{name}</span>
                      <span className="font-medium tabular-nums">{show(Number(value))}</span>
                    </span>
                  )}
                />
              }
            />
            <Pie
              data={filled.length ? filled : [{ label: "None", value: 1, color: "var(--muted)" }]}
              dataKey="value"
              nameKey="label"
              innerRadius={60}
              outerRadius={86}
              stroke="var(--card)"
              strokeWidth={filled.length > 1 ? 3 : 0}
              isAnimationActive={false}
            >
              {(filled.length ? filled : [{ label: "None", color: "var(--muted)" }]).map((slice) => (
                <Cell key={slice.label} fill={slice.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <span className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-xl font-bold tracking-tight">{total}</span>
          <span className="text-xs text-muted-foreground">{caption}</span>
        </span>
      </div>
      <dl className="w-full divide-y">
        {slices.map((slice) => (
          <div key={slice.label} className="flex items-center gap-2.5 py-2.5 last:pb-0">
            <span className="size-3 rounded-[4px]" style={{ background: slice.color }} aria-hidden />
            <dt className="flex-1">{slice.label}</dt>
            <dd className="font-semibold tabular-nums">{show(slice.value)}</dd>
            <dd className="w-10 text-right text-xs text-muted-foreground tabular-nums">
              {sum ? Math.round((slice.value / sum) * 100) : 0}%
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const More = ({ to, children }: { to: string; children: string }) => (
  <Button asChild variant="ghost" size="sm" className="-mr-3 text-info-ink">
    <Link to={to}>
      {children} <ArrowRight />
    </Link>
  </Button>
);
