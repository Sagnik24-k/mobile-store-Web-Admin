import { useQuery } from "@tanstack/react-query";
import { HardHat } from "lucide-react";
import { Link } from "react-router";
import { call } from "@/api-client/index.ts";
import { DataTable, type Column } from "@/components/DataTable";
import { EmptyState, Loaded, PageTitle, Person } from "@/components/kit";
import { REFRESH, paths, useTechnicians } from "@/lib/live";
import { api, useCan } from "@/lib/session";

type Row = { id: string; name: string; open: number; finished?: number; days?: number | null; returned?: number };

const base: Column<Row>[] = [
  {
    header: "Name",
    sort: (row) => row.name,
    cell: (row) => (
      <Link to={`${paths.jobs}?status=OPEN&technician=${row.id}`} className="flex items-center gap-3 rounded font-medium">
        <Person name={row.name} /> {row.name}
      </Link>
    ),
  },
  { header: "Open now", align: "right", sort: (row) => row.open, cell: (row) => row.open },
];
const month: Column<Row>[] = [
  { header: "Finished", align: "right", sort: (row) => row.finished ?? 0, cell: (row) => row.finished },
  { header: "Average days", align: "right", sort: (row) => row.days ?? 0, cell: (row) => row.days?.toFixed(1) ?? "–", wide: true },
  { header: "Came back", align: "right", sort: (row) => row.returned ?? 0, cell: (row) => row.returned },
];

/** The owner sees the results of the month, reception only who is free. */
export function Technicians() {
  const owner = useCan()("finance.view");
  const people = useTechnicians();
  const report = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => call(api.GET("/api/v1/reports/dashboard")),
    refetchInterval: REFRESH,
    enabled: owner,
  });
  const table = (rows: Row[]) => (
    <DataTable
      rows={rows}
      columns={owner ? [...base, ...month] : base}
      rowKey={(row) => row.id}
      href={(row) => `${paths.jobs}?status=OPEN&technician=${row.id}`}
      searchText={(row) => row.name}
      empty={
        <EmptyState icon={HardHat} title="No technician yet">
          The owner adds one under Employees, with a role that may repair phones.
        </EmptyState>
      }
    />
  );
  return (
    <>
      <PageTitle icon={HardHat} hue="teal" description={owner ? "Work of this month." : "Who has how much to do."}>
        Technicians
      </PageTitle>
      {owner ? (
        <Loaded query={report}>
          {({ technicians }) =>
            table(
              technicians.map((person) => ({
                id: person.id,
                name: person.name,
                open: person.open,
                finished: person.finished_this_month,
                days: person.average_days,
                returned: person.returned_this_month,
              })),
            )
          }
        </Loaded>
      ) : (
        <Loaded query={people}>{(list) => table(list.map((person) => ({ id: person.id, name: person.name, open: person.open_jobs })))}</Loaded>
      )}
    </>
  );
}
