import {
  BarChart3,
  Boxes,
  Coins,
  FileText,
  PackageCheck,
  PackageX,
  PiggyBank,
  ReceiptIndianRupee,
  ShoppingCart,
  TrendingUp,
  TriangleAlert,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { DataTable, type Column } from "@/components/DataTable";
import { Figure, Figures } from "@/components/figures";
import { PageTitle, Panel, Status, type Tone } from "@/components/kit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useFormat } from "@/lib/format";
import type { Hue } from "@/lib/hues";
import { RevenueChart, type DashboardData } from "@/screens/OwnerDashboard";

/* Pages whose backend does not exist yet: stock and accounts. Used by the design preview only. */

function Records<Row extends { id: string }>({
  title,
  description,
  rows,
  columns,
  searchText,
  icon,
  hue,
  children,
}: {
  icon: LucideIcon;
  hue: Hue;
  /** Headline numbers above the table. */
  children?: ReactNode;
  title: string;
  description: string;
  rows: Row[];
  columns: Column<Row>[];
  searchText: (row: Row) => string;
}) {
  return (
    <>
      <PageTitle icon={icon} hue={hue} description={description}>
        {title}
      </PageTitle>
      {children && <div className="mb-6">{children}</div>}
      <DataTable rows={rows} columns={columns} rowKey={(row) => row.id} searchText={searchText} />
    </>
  );
}

const Main = ({ children, note }: { children: ReactNode; note?: ReactNode }) => (
  <span className="block max-w-56">
    <span className="block truncate font-medium">{children}</span>
    {note && <span className="block truncate text-xs text-muted-foreground">{note}</span>}
  </span>
);

const sum = <Row,>(rows: Row[], value: (row: Row) => number) => rows.reduce((all, row) => all + value(row), 0);

export type PartRow = { id: string; name: string; store: number; withTechnicians: number; limit: number; cost?: number };
const stockState = (row: PartRow): [Tone, string] =>
  row.store === 0 ? ["danger", "None left"] : row.store <= row.limit ? ["warning", "Low"] : ["success", "In stock"];
export function Inventory({ rows }: { rows: PartRow[] }) {
  const { money } = useFormat();
  return (
    <Records
      icon={Boxes}
      hue="amber"
      title="Inventory"
      description="Parts in the store and with technicians."
      rows={rows}
      searchText={(row) => row.name}
      columns={[
        { header: "Part", sort: (row) => row.name, cell: (row) => <Main>{row.name}</Main> },
        {
          header: "State",
          sort: (row) => row.store - row.limit,
          cell: (row) => {
            const [tone, label] = stockState(row);
            return <Status tone={tone}>{label}</Status>;
          },
        },
        { header: "Store", align: "right", sort: (row) => row.store, cell: (row) => row.store },
        { header: "With technicians", align: "right", cell: (row) => row.withTechnicians, wide: true },
        { header: "Warn at", align: "right", cell: (row) => row.limit, wide: true },
        { header: "Last cost", align: "right", cell: (row) => (row.cost === undefined ? "–" : money(row.cost)), wide: true },
      ]}
    >
      <Figures>
        <Figure label="Kinds of parts" value={rows.length} icon={Boxes} hue="blue" />
        <Figure label="In stock" value={rows.filter((row) => row.store > row.limit).length} note="Above the limit" icon={PackageCheck} hue="green" />
        <Figure label="Low" value={rows.filter((row) => row.store > 0 && row.store <= row.limit).length} note="Order soon" icon={TriangleAlert} hue="amber" />
        <Figure label="None left" value={rows.filter((row) => row.store === 0).length} note="Order now" icon={PackageX} hue="pink" />
      </Figures>
    </Records>
  );
}

export type VendorRow = { id: string; name: string; supplies: string; bought: number; owed: number };
export function Vendors({ rows }: { rows: VendorRow[] }) {
  const { money } = useFormat();
  return (
    <Records
      icon={Truck}
      hue="green"
      title="Vendors"
      description="Where the parts come from."
      rows={rows}
      searchText={(row) => `${row.name} ${row.supplies}`}
      columns={[
        { header: "Vendor", sort: (row) => row.name, cell: (row) => <Main note={row.supplies}>{row.name}</Main> },
        { header: "Bought this year", align: "right", sort: (row) => row.bought, cell: (row) => money(row.bought) },
        { header: "You owe", align: "right", sort: (row) => row.owed, cell: (row) => (row.owed ? money(row.owed) : "–") },
      ]}
    />
  );
}

export type PurchaseRow = { id: string; at: string; vendor: string; items: string; amount: number; paid: boolean };
export function Purchases({ rows }: { rows: PurchaseRow[] }) {
  const { money, date } = useFormat();
  return (
    <Records
      icon={ShoppingCart}
      hue="pink"
      title="Purchases"
      description="Parts bought for the store."
      rows={rows}
      searchText={(row) => `${row.vendor} ${row.items}`}
      columns={[
        { header: "Date", sort: (row) => row.at, cell: (row) => date(row.at) },
        { header: "Purchase", cell: (row) => <Main note={row.vendor}>{row.items}</Main> },
        { header: "Amount", align: "right", sort: (row) => row.amount, cell: (row) => money(row.amount) },
        { header: "Paid", cell: (row) => <Status tone={row.paid ? "success" : "warning"}>{row.paid ? "Paid" : "Owed"}</Status> },
      ]}
    />
  );
}

export type InvoiceRow = { id: string; number: string; at: string; customer: string; amount: number; tax: number; due: number };
export function Invoices({ rows }: { rows: InvoiceRow[] }) {
  const { money, date } = useFormat();
  return (
    <Records
      icon={FileText}
      hue="sky"
      title="Invoices"
      description="Bills given to customers."
      rows={rows}
      searchText={(row) => `${row.number} ${row.customer}`}
      columns={[
        { header: "Invoice", sort: (row) => row.number, cell: (row) => <Main note={row.customer}>{row.number}</Main> },
        { header: "Date", sort: (row) => row.at, cell: (row) => date(row.at), wide: true },
        { header: "Tax", align: "right", cell: (row) => money(row.tax), wide: true },
        { header: "Total", align: "right", sort: (row) => row.amount, cell: (row) => money(row.amount) },
        { header: "State", cell: (row) => <Status tone={row.due ? "warning" : "success"}>{row.due ? `${money(row.due)} due` : "Paid"}</Status> },
      ]}
    />
  );
}

export type ExpenseRow = { id: string; at: string; label: string; category: string; amount: number };
export function Expenses({ rows }: { rows: ExpenseRow[] }) {
  const { money, date } = useFormat();
  return (
    <Records
      icon={ReceiptIndianRupee}
      hue="pink"
      title="Expenses"
      description="Costs of running the shop. Parts are under Purchases."
      rows={rows}
      searchText={(row) => `${row.label} ${row.category}`}
      columns={[
        { header: "Expense", sort: (row) => row.label, cell: (row) => <Main note={row.category}>{row.label}</Main> },
        { header: "Date", sort: (row) => row.at, cell: (row) => date(row.at) },
        { header: "Amount", align: "right", sort: (row) => row.amount, cell: (row) => money(row.amount) },
      ]}
    />
  );
}

export type ProfitRow = NonNullable<DashboardData["results"]>[number] & { expenses: number };
export function Reports({ rows }: { rows: ProfitRow[] }) {
  const { money, moneyShort } = useFormat();
  const span = `Last ${rows.length} months`;
  return (
    <>
      <PageTitle icon={BarChart3} hue="violet" description="Revenue is invoices issued. Gross profit takes off the parts used, net profit also the expenses.">
        Reports
      </PageTitle>
      <div className="space-y-6">
        <Figures>
          <Figure label="Revenue" value={moneyShort(sum(rows, (row) => row.revenue))} note={span} icon={TrendingUp} hue="blue" trend={rows.map((row) => row.revenue)} />
          <Figure label="Gross profit" value={moneyShort(sum(rows, (row) => row.profit))} note={span} icon={Coins} hue="teal" trend={rows.map((row) => row.profit)} />
          <Figure label="Expenses" value={moneyShort(sum(rows, (row) => row.expenses))} note={span} icon={ReceiptIndianRupee} hue="pink" trend={rows.map((row) => row.expenses)} />
          <Figure label="Net profit" value={moneyShort(sum(rows, (row) => row.profit - row.expenses))} note={span} icon={PiggyBank} hue="violet" trend={rows.map((row) => row.profit - row.expenses)} />
        </Figures>
        <Panel title="Revenue and profit by month">
          <RevenueChart results={rows} className="h-80" />
        </Panel>
        <Panel title="The same in numbers" flush>
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Month</TableHead>
                {["Revenue", "Gross profit", "Expenses", "Net profit"].map((label) => (
                  <TableHead key={label} className="text-right">
                    {label}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.label}>
                  <TableCell className="font-medium">{row.label}</TableCell>
                  {[row.revenue, row.profit, row.expenses, row.profit - row.expenses].map((value, index) => (
                    <TableCell key={index} className="text-right tabular-nums last:font-semibold">
                      {money(value)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </>
  );
}
