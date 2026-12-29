import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Link } from "react-router";
import { call, type EmployeeCreate } from "@/api-client/index.ts";
import { EmployeeForm } from "@/components/EmployeeForm";
import { PageTitle } from "@/components/kit";
import { SetupLinkBox } from "@/components/SetupLinkBox";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/session";

export function NewEmployee() {
  const cache = useQueryClient();
  const create = useMutation({
    mutationFn: (body: EmployeeCreate) => call(api.POST("/api/v1/employees", { body })),
    onSuccess: () => cache.invalidateQueries(),
  });
  if (create.data) {
    return (
      <div className="max-w-3xl">
        <PageTitle icon={UserPlus} hue="violet">{create.data.employee.name} was added</PageTitle>
        <SetupLinkBox link={create.data.setup_link} employee={create.data.employee} />
        <Button asChild variant="outline" className="mt-5">
          <Link to="/employees">
            <ArrowLeft /> Back to employees
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="max-w-4xl">
      <PageTitle description="They get a link to set their own password. You never see it.">Add employee</PageTitle>
      <EmployeeForm onSubmit={create.mutate} error={create.error} busy={create.isPending} />
    </div>
  );
}
