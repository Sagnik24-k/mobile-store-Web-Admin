import { useQuery } from "@tanstack/react-query";
import { Smartphone } from "lucide-react";
import { Link } from "react-router";
import { call } from "@/api-client/index.ts";
import { DataTable } from "@/components/DataTable";
import { EmptyState, Loaded, PageTitle, Status } from "@/components/kit";
import { useFormat } from "@/lib/format";
import { deviceName, paths, useListQuery } from "@/lib/live";
import { api } from "@/lib/session";
import { EditDevice } from "@/pages/Customers";

export function Devices() {
  const { fullDate, paise } = useFormat();
  const list = useListQuery();
  const devices = useQuery({
    queryKey: ["devices", list.query],
    queryFn: () => call(api.GET("/api/v1/devices", { params: { query: list.query } })),
    placeholderData: (previous) => previous,
  });
  return (
    <>
      <PageTitle icon={Smartphone} hue="sky" description="A phone is registered once and can come back many times.">
        Devices
      </PageTitle>
      <Loaded query={devices}>
        {(data) => (
          <DataTable
            rows={data.items}
            rowKey={(row) => row.id}
            searchLabel="Phone, IMEI, customer or mobile"
            paging={list.paging(data)}
            empty={
              <EmptyState icon={Smartphone} title="No phones yet">
                A phone is registered when you receive it for the first time.
              </EmptyState>
            }
            columns={[
              {
                header: "Phone",
                sort: deviceName,
                cell: (row) => (
                  <span className="block max-w-40 sm:max-w-64">
                    <span className="block truncate font-medium">{deviceName(row)}</span>
                    <Link to={`${paths.customers}/${row.customer_id}`} className="block truncate text-xs text-muted-foreground hover:underline">
                      {row.customer.name}
                    </Link>
                  </span>
                ),
              },
              { header: "IMEI", cell: (row) => <span className="tabular-nums">{row.imei ?? "–"}</span>, wide: true },
              { header: "Class", sort: (row) => row.class_name, cell: (row) => row.class_name, wide: true },
              {
                header: "Registered",
                sort: (row) => row.registration?.created_at ?? "",
                cell: (row) =>
                  row.fee_due_paise ? (
                    <Status tone="warning">{paise(row.fee_due_paise)} not paid</Status>
                  ) : row.registration ? (
                    fullDate(row.registration.created_at)
                  ) : (
                    "Not yet"
                  ),
                wide: true,
              },
              {
                header: "In the shop",
                cell: (row) =>
                  row.open_job_id ? (
                    <Link to={`${paths.jobs}/${row.open_job_id}`}>
                      <Status tone="info">{row.open_job_number}</Status>
                    </Link>
                  ) : (
                    <span className="text-muted-foreground">No</span>
                  ),
              },
              { header: "Change", align: "right", cell: (row) => <EditDevice device={row} />, wide: true },
            ]}
          />
        )}
      </Loaded>
    </>
  );
}
