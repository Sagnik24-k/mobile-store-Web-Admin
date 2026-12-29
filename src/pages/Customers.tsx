import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Mail, MapPin, MessageCircle, Pencil, Phone, Plus, Smartphone, UsersRound } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router";
import { call } from "@/api-client/index.ts";
import { Action, ActionForm, useActionErrors } from "@/components/Action";
import { DataTable } from "@/components/DataTable";
import { Combobox } from "@/components/Combobox";
import { SelectField } from "@/components/fields";
import { Button, EmptyState, Loaded, PageTitle, Panel, Person, Status, TextField } from "@/components/kit";
import { useFormat } from "@/lib/format";
import { REFRESH, deviceName, paths, useDeviceClasses, useJobs, useListQuery, useRepairSettings, type Customer, type Device } from "@/lib/live";
import { api, useCan } from "@/lib/session";
import { useJobColumns } from "@/pages/Jobs";

export function Customers() {
  const { paise } = useFormat();
  const list = useListQuery();
  const customers = useQuery({
    queryKey: ["customers", list.query],
    queryFn: () => call(api.GET("/api/v1/customers", { params: { query: list.query } })),
    placeholderData: (previous) => previous,
  });
  return (
    <>
      <PageTitle icon={UsersRound} hue="violet" description="Everyone who has left a phone here.">
        Customers
      </PageTitle>
      <Loaded query={customers}>
        {(data) => (
          <DataTable
            rows={data.items}
            rowKey={(row) => row.id}
            href={(row) => `${paths.customers}/${row.id}`}
            searchLabel="Name or mobile number"
            paging={list.paging(data)}
            empty={
              <EmptyState icon={UsersRound} title="No customers yet">
                A customer is saved when you receive their first phone.
              </EmptyState>
            }
            columns={[
              {
                header: "Name",
                sort: (row) => row.name,
                cell: (row) => (
                  <Link to={`${paths.customers}/${row.id}`} className="flex items-center gap-3 rounded">
                    <Person name={row.name} />
                    <span className="block max-w-40 sm:max-w-64">
                      <span className="block truncate font-medium">{row.name}</span>
                      {row.mobile && <span className="block text-xs text-muted-foreground tabular-nums">{row.mobile}</span>}
                    </span>
                  </Link>
                ),
              },
              { header: "Phones", align: "right", sort: (row) => row.phones, cell: (row) => row.phones },
              { header: "Repairs", align: "right", sort: (row) => row.jobs, cell: (row) => row.jobs },
              { header: "Due", align: "right", sort: (row) => row.due_paise, cell: (row) => (row.due_paise ? paise(row.due_paise) : "–") },
            ]}
          />
        )}
      </Loaded>
    </>
  );
}

function EditCustomer({ customer }: { customer: Customer }) {
  const [values, setValues] = useState({
    name: customer.name,
    mobile: customer.mobile ?? "",
    whatsapp: customer.whatsapp ?? "",
    email: customer.email ?? "",
    address: customer.address ?? "",
  });
  const errors = useActionErrors();
  const labels = { name: "Full name", mobile: "Mobile number", whatsapp: "WhatsApp number, if different", email: "Email", address: "Address" };
  const keys = Object.keys(labels) as (keyof typeof labels)[];
  const body = { ...values, whatsapp: values.whatsapp || null, email: values.email || null, address: values.address || null };
  return (
    <ActionForm
      submit="Save changes"
      message="Customer changed."
      ready={!!values.name.trim() && !!values.mobile.trim()}
      run={() => call(api.PATCH("/api/v1/customers/{customer_id}", { params: { path: { customer_id: customer.id } }, body }))}
    >
      {keys.map((key) => (
        <TextField key={key} label={labels[key]} value={values[key]} onChange={(event) => setValues({ ...values, [key]: event.target.value })} error={errors[key]} />
      ))}
    </ActionForm>
  );
}

function EditDeviceForm({ device }: { device: Device }) {
  const brands = useRepairSettings().data?.brands ?? [];
  const classes = useDeviceClasses().data ?? [];
  const [values, setValues] = useState({
    brand: device.brand,
    model: device.model,
    class_id: device.class_id,
    purchase_year: device.purchase_year ? String(device.purchase_year) : "",
    imei: device.imei ?? "",
    serial: device.serial ?? "",
  });
  const set = (change: Partial<typeof values>) => setValues({ ...values, ...change });
  const errors = useActionErrors();
  const body = { ...values, purchase_year: values.purchase_year ? Number(values.purchase_year) : null, imei: values.imei || null, serial: values.serial || null };
  return (
    <ActionForm
      submit="Save changes"
      message="Phone changed."
      ready={!!values.model.trim()}
      run={() => call(api.PATCH("/api/v1/devices/{device_id}", { params: { path: { device_id: device.id } }, body }))}
    >
      <Combobox label="Brand" options={brands} value={values.brand} onChange={(brand) => set({ brand })} />
      <TextField label="Model" value={values.model} onChange={(event) => set({ model: event.target.value })} error={errors.model} />
      <SelectField
        label="Class"
        value={values.class_id}
        onChange={(class_id) => set({ class_id })}
        options={classes.filter((item) => item.active || item.id === device.class_id).map((item) => ({ value: item.id, label: [item.name, item.description].filter(Boolean).join(", ") }))}
        error={errors.class_id}
      />
      <TextField label="Purchase year" inputMode="numeric" value={values.purchase_year} onChange={(event) => set({ purchase_year: event.target.value.replace(/\D/g, "").slice(0, 4) })} error={errors.purchase_year} />
      <TextField label="IMEI" inputMode="numeric" value={values.imei} onChange={(event) => set({ imei: event.target.value })} error={errors.imei} />
      <TextField label="Serial number" value={values.serial} onChange={(event) => set({ serial: event.target.value })} error={errors.serial} />
    </ActionForm>
  );
}
export const EditDevice = ({ device }: { device: Device }) => (
  <Action icon={Pencil} variant="ghost" size="sm" label="Edit" title={`Edit ${deviceName(device)}`} text="Changing the class does not change a fee that is already paid.">
    <EditDeviceForm device={device} />
  </Action>
);

function Details({ customer }: { customer: Customer }) {
  const { paise, fullDate } = useFormat();
  const can = useCan();
  const list = useListQuery();
  const jobs = useJobs({ ...list.query, show: "ALL", customer_id: customer.id });
  const columns = useJobColumns().filter((column) => column.header !== "Customer");
  const contact = [
    { icon: Phone, value: customer.mobile, href: `tel:${customer.mobile}` },
    { icon: MessageCircle, value: customer.whatsapp && `${customer.whatsapp} (WhatsApp)` },
    { icon: Mail, value: customer.email, href: `mailto:${customer.email}` },
    { icon: MapPin, value: customer.address },
  ].filter((item) => item.value);
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-3 mb-2 text-muted-foreground">
        <Link to={paths.customers}>
          <ArrowLeft /> Customers
        </Link>
      </Button>
      <PageTitle
        description={`${customer.devices.length} ${customer.devices.length === 1 ? "phone" : "phones"}, ${customer.jobs} ${customer.jobs === 1 ? "repair" : "repairs"}`}
        action={
          <>
            {can("customer.view_contact") && (
              <Action icon={Pencil} variant="outline" label="Edit" title="Edit customer">
                <EditCustomer customer={customer} />
              </Action>
            )}
            {can("job.receive") && customer.mobile && (
              <Button asChild>
                <Link to={`${paths.receive}?mobile=${customer.mobile}`}>
                  <Plus /> Receive a phone
                </Link>
              </Button>
            )}
          </>
        }
      >
        <Person name={customer.name} size="lg" /> {customer.name}
        {customer.due_paise > 0 && <Status tone="warning">{paise(customer.due_paise)} due</Status>}
      </PageTitle>
      <div className="mb-6 grid items-start gap-6 lg:grid-cols-3">
        <Panel title="Contact">
          {contact.length ? (
            <ul className="space-y-3">
              {contact.map(({ icon: Icon, value, href }) => (
                <li key={value} className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  {href ? (
                    <a href={href} className="hover:underline">
                      {value}
                    </a>
                  ) : (
                    value
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">You cannot see contact details.</p>
          )}
        </Panel>
        <Panel title="Phones" className="lg:col-span-2" flush>
          {customer.devices.length ? (
            <ul className="divide-y">
              {customer.devices.map((device) => (
                <li key={device.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <Smartphone className="size-5 text-muted-foreground" aria-hidden />
                  <span className="min-w-40 flex-1">
                    <span className="block font-medium">{deviceName(device)}</span>
                    <span className="block text-xs text-muted-foreground">
                      {[device.class_name, device.imei && `IMEI ${device.imei}`, device.registration && `registered ${fullDate(device.registration.created_at)}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  {device.fee_due_paise > 0 && <Status tone="warning">Fee {paise(device.fee_due_paise)} not paid</Status>}
                  {device.open_job_id && (
                    <Link to={`${paths.jobs}/${device.open_job_id}`}>
                      <Status tone="info">In the shop: {device.open_job_number}</Status>
                    </Link>
                  )}
                  <EditDevice device={device} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Smartphone} title="No phone yet" />
          )}
        </Panel>
      </div>
      <h2 className="mb-3 text-lg font-semibold tracking-tight">Repairs</h2>
      <Loaded query={jobs}>
        {(data) => (
          <DataTable
            rows={data.items}
            columns={columns}
            rowKey={(job) => job.id}
            href={(job) => `${paths.jobs}/${job.id}`}
            searchLabel="Job or phone"
            paging={list.paging(data)}
            empty={<EmptyState icon={Smartphone} title="No repairs yet" />}
          />
        )}
      </Loaded>
    </>
  );
}

export function CustomerPage() {
  const { id = "" } = useParams();
  const customer = useQuery({
    queryKey: ["customer", id],
    queryFn: () => call(api.GET("/api/v1/customers/{customer_id}", { params: { path: { customer_id: id } } })),
    refetchInterval: REFRESH,
  });
  return <Loaded query={customer}>{(data) => <Details key={data.id} customer={data} />}</Loaded>;
}
