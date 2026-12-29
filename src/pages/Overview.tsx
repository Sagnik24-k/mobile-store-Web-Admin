import { useQuery } from "@tanstack/react-query";
import { LayoutDashboard, Plus, UserPlus } from "lucide-react";
import { call } from "@/api-client/index.ts";
import { Donut, Figures, Hero, HeroAction, More } from "@/components/figures";
import { EmptyState, Loaded, Panel } from "@/components/kit";
import { Skeleton } from "@/components/ui/skeleton";
import { toDashboard } from "@/lib/dashboard";
import { useFormat } from "@/lib/format";
import { REFRESH, paths } from "@/lib/live";
import { api, useCan, useMe } from "@/lib/session";
import { ReceptionDesk, TechnicianBench } from "@/pages/Desk";
import { OwnerDashboard } from "@/screens/OwnerDashboard";

function Team() {
  const employees = useQuery({ queryKey: ["employees"], queryFn: () => call(api.GET("/api/v1/employees")) });
  return (
    <Panel title="Team" description="Everyone with a login." action={<More to="/employees">All</More>}>
      <Loaded query={employees}>
        {(list) => {
          const count = (status: string) => list.filter((person) => person.status === status).length;
          return (
            <Donut
              total={list.length}
              caption={list.length === 1 ? "person" : "people"}
              slices={[
                { label: "Active", value: count("ACTIVE"), color: "var(--chart-1)" },
                { label: "Invited", value: count("INVITED"), color: "var(--chart-2)" },
                { label: "Suspended", value: count("SUSPENDED"), color: "var(--chart-5)" },
              ]}
            />
          );
        }}
      </Loaded>
    </Panel>
  );
}

const Waiting = () => (
  <div className="space-y-6" role="status" aria-label="Loading">
    <Skeleton className="h-24 rounded-2xl" />
    <Figures>
      {[1, 2, 3, 4].map((key) => (
        <Skeleton key={key} className="h-36 rounded-2xl" />
      ))}
    </Figures>
    <Skeleton className="h-80 rounded-2xl" />
  </div>
);

function Owner() {
  const { locale } = useFormat();
  const me = useMe();
  const can = useCan();
  const report = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => call(api.GET("/api/v1/reports/dashboard")),
    refetchInterval: REFRESH,
  });
  return (
    <Loaded query={report} skeleton={<Waiting />}>
      {(data) => (
        <OwnerDashboard
          name={me.name}
          data={toDashboard(data, locale)}
          paths={{ jobs: paths.jobs, payments: paths.payments, technicians: paths.technicians }}
          actions={
            <>
              {can("job.receive") && (
                <HeroAction to={paths.receive} icon={Plus} main>
                  Receive new phone
                </HeroAction>
              )}
              {can("employee.manage") && (
                <HeroAction to="/employees/new" icon={UserPlus}>
                  Add employee
                </HeroAction>
              )}
            </>
          }
        >
          {can("employee.manage") && <Team />}
        </OwnerDashboard>
      )}
    </Loaded>
  );
}

function Other() {
  const me = useMe();
  return (
    <>
      <Hero title={`Hello, ${me.name}`} text={`${me.shop_name} · ${me.roles.join(", ")}`} />
      <Panel>
        <EmptyState icon={LayoutDashboard} title="Choose a page from the menu">
          Your role has no overview of its own. The owner can change what you may do.
        </EmptyState>
      </Panel>
    </>
  );
}

/** First page. Everyone sees the numbers of their own work; the server decides which it gives out. */
export function Overview() {
  const can = useCan();
  if (can("finance.view")) return <Owner />;
  if (can("job.view_all")) return <ReceptionDesk />;
  return can("job.repair") ? <TechnicianBench /> : <Other />;
}
