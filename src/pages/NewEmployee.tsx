import { call, type EmployeeCreate } from "../api-client/index.ts";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { EmployeeForm } from "../components/EmployeeForm";
import { SetupLinkBox } from "../components/SetupLinkBox";
import { PageTitle, buttonClass } from "../components/ui";
import { api } from "../lib/session";

export function NewEmployee() {
  const cache = useQueryClient();
  const create = useMutation({
    mutationFn: (body: EmployeeCreate) => call(api.POST("/api/v1/employees", { body })),
    onSuccess: () => cache.invalidateQueries(),
  });
  if (create.data) {
    return (
      <>
        <PageTitle>{create.data.employee.name} was added</PageTitle>
        <SetupLinkBox link={create.data.setup_link} employee={create.data.employee} />
        <Link className={`${buttonClass("plain")} mt-5`} to="/employees">
          Back to employees
        </Link>
      </>
    );
  }
  return (
    <>
      <PageTitle>Add employee</PageTitle>
      <EmployeeForm onSubmit={create.mutate} error={create.error} busy={create.isPending} />
    </>
  );
}
