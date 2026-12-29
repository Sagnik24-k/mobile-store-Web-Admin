import { ClipboardList, PackageOpen, Plus } from "lucide-react";
import { useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import { DataTable, type Column } from "@/components/DataTable";
import { JobState, PromisedDate } from "@/components/job";
import { Button, EmptyState, Loaded, PageTitle, Person, Status } from "@/components/kit";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFormat } from "@/lib/format";
import { jobStatus, type JobStatus } from "@/lib/job";
import { deviceName, paths, useJobs, useListQuery, type JobRow, type JobShow } from "@/lib/live";
import { useCan } from "@/lib/session";

const lists: Partial<Record<JobShow, string>> = { OPEN: "All open", LATE: "Late", UNPAID: "Finished, not paid", ALL: "Everything" };
const ownLists: Partial<Record<JobShow, string>> = { MINE: "My work", POOL: "Free phones", ALL: "Everything" };

export const holderName = (job: JobRow) =>
  job.holder === "CUSTOMER" ? "Customer" : (job.holding_employee?.name ?? (job.holder === "RECEPTION" ? "Reception" : "Technician"));

export function useJobColumns(): Column<JobRow>[] {
  const { date, paise } = useFormat();
  return [
    {
      header: "Job",
      sort: (job) => job.created_at,
      cell: (job) => (
        <Link to={`${paths.jobs}/${job.id}`} className="block rounded">
          <span className="block font-semibold tabular-nums">{job.number}</span>
          <span className="block text-xs text-muted-foreground">{date(job.created_at)}</span>
        </Link>
      ),
    },
    {
      header: "Phone",
      sort: (job) => deviceName(job.device),
      cell: (job) => (
        <span className="block max-w-28 sm:max-w-60">
          <span className="block truncate font-medium">{deviceName(job.device)}</span>
          <span className="block truncate text-xs text-muted-foreground">{job.problem}</span>
        </span>
      ),
    },
    {
      header: "Customer",
      sort: (job) => job.customer?.name ?? "",
      cell: (job) =>
        job.customer && (
          <span className="flex items-center gap-2.5">
            <Person name={job.customer.name} /> {job.customer.name}
          </span>
        ),
      wide: true,
    },
    {
      header: "Status",
      sort: (job) => Object.keys(jobStatus).indexOf(job.status),
      cell: (job) => (
        <span className="flex flex-wrap items-center gap-1.5">
          <JobState status={job.status} />
          {job.priority === "URGENT" && <Status tone="danger">Urgent</Status>}
        </span>
      ),
    },
    {
      header: "Technician",
      sort: (job) => job.technician?.name ?? "",
      cell: (job) => job.technician?.name ?? <span className="text-muted-foreground">Pool</span>,
      wide: true,
    },
    { header: "Phone is with", cell: holderName, wide: true },
    { header: "Promised", sort: (job) => job.promised_at, cell: (job) => <PromisedDate at={job.promised_at} late={job.late} />, wide: true },
    {
      header: "Due",
      align: "right",
      sort: (job) => job.due_paise ?? 0,
      cell: (job) => (job.due_paise && job.due_paise > 0 ? paise(job.due_paise) : "–"),
      wide: true,
    },
  ];
}

export function Jobs() {
  const can = useCan();
  const all = can("job.view_all");
  const options = all ? lists : ownLists;
  const [params, setParams] = useSearchParams();
  const filter = params.get("status") ?? Object.keys(options)[0]!;
  const technician = params.get("technician") ?? undefined;
  const list = useListQuery();
  const { setPage } = list;
  useEffect(() => setPage(1), [filter, setPage]);
  const jobs = useJobs({
    ...list.query,
    technician_id: technician,
    ...(filter in options ? { show: filter as JobShow } : { show: "ALL" as const, status: filter as JobStatus }),
  });
  const columns = useJobColumns();
  return (
    <>
      <PageTitle icon={ClipboardList} hue="orange" description={jobs.data && `${jobs.data.total} in this list`}>
        Jobs
      </PageTitle>
      <Loaded query={jobs}>
        {(data) => (
          <DataTable
            rows={data.items}
            columns={all ? columns : columns.filter((column) => column.header !== "Due")}
            rowKey={(job) => job.id}
            href={(job) => `${paths.jobs}/${job.id}`}
            searchLabel="Job, customer, mobile or phone"
            paging={list.paging(data)}
            filters={
              <>
                <Select value={filter} onValueChange={(status) => setParams({ status, ...(technician && { technician }) })}>
                  <SelectTrigger className="w-full sm:w-52" aria-label="Status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {Object.entries(options).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                    {(Object.keys(jobStatus) as JobStatus[]).map((status) => (
                      <SelectItem key={status} value={status}>
                        {jobStatus[status].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {technician && (
                  <Button variant="outline" onClick={() => setParams({ status: filter })}>
                    All technicians
                  </Button>
                )}
              </>
            }
            empty={
              <EmptyState
                icon={PackageOpen}
                title="No phone in this list"
                action={
                  can("job.receive") && (
                    <Button asChild>
                      <Link to={paths.receive}>
                        <Plus /> Receive new phone
                      </Link>
                    </Button>
                  )
                }
              />
            }
          />
        )}
      </Loaded>
    </>
  );
}
