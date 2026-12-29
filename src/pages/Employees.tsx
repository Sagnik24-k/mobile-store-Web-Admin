import { useQuery } from "@tanstack/react-query";
import { UserPlus, UsersRound } from "lucide-react";
import { Link } from "react-router";
import { call, type Employee } from "@/api-client/index.ts";
import { DataTable, type Column } from "@/components/DataTable";
import { EmployeeState, Loaded, HueBadge, PageTitle, Person } from "@/components/kit";
import { Button } from "@/components/ui/button";
import { hueOf } from "@/lib/hues";
import { api } from "@/lib/session";

const roleNames = (employee: Employee) => employee.roles.map((role) => role.name).join(", ");

const columns: Column<Employee>[] = [
  {
    header: "Name",
    sort: (employee) => employee.name.toLowerCase(),
    cell: (employee) => (
      <Link to={`/employees/${employee.id}`} className="flex items-center gap-3 rounded-md">
        <Person name={employee.name} />
        <span>
          <span className="block font-medium">{employee.name}</span>
          <span className="block text-xs text-muted-foreground">{employee.employee_code}</span>
        </span>
      </Link>
    ),
  },
  { header: "Role", sort: roleNames, cell: (employee) => (
      <span className="flex flex-wrap gap-1.5">
        {employee.roles.map((role) => (
          <HueBadge key={role.id} hue={hueOf(role.name)}>
            {role.name}
          </HueBadge>
        ))}
      </span>
    ), wide: true },
  { header: "Mobile", cell: (employee) => <span className="tabular-nums">{employee.mobile}</span>, wide: true },
  {
    header: "Status",
    sort: (employee) => employee.status,
    cell: (employee) => <EmployeeState status={employee.status} />,
  },
];

export function Employees() {
  const employees = useQuery({ queryKey: ["employees"], queryFn: () => call(api.GET("/api/v1/employees")) });
  return (
    <>
      <PageTitle icon={UsersRound} hue="violet"
        description="Everyone who can sign in to this shop."
        action={
          <Button asChild>
            <Link to="/employees/new">
              <UserPlus /> Add employee
            </Link>
          </Button>
        }
      >
        Employees
      </PageTitle>
      <Loaded query={employees}>
        {(list) => (
          <DataTable
            rows={list}
            columns={columns}
            rowKey={(employee) => employee.id}
            searchLabel="Search by name, ID or mobile"
            searchText={(employee) => `${employee.name} ${employee.employee_code} ${employee.mobile}`}
            href={(employee) => `/employees/${employee.id}`}
          />
        )}
      </Loaded>
    </>
  );
}
