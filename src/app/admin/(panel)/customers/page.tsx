import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import {
  CUSTOMERS_PAGE_SIZE,
  listCustomers,
} from "@/features/admin/data/customerRepository";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { firstParam, parsePage } from "@/features/admin/lib/searchParams";

export const metadata: Metadata = { title: "Customers" };

interface CustomersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CustomersPage({
  searchParams,
}: CustomersPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const params = await searchParams;
  const page = parsePage(firstParam(params.page));
  const customers = await listCustomers(supabase, page);

  return (
    <>
      <AdminPageHeader
        title="Customers"
        description="Names and phone numbers for order fulfilment. Email addresses and login details are not shown here."
      />
      {customers.length === 0 ? (
        <p className="text-ink-soft">No customer accounts yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Customers</caption>
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Phone
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Joined
                </th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr
                  key={customer.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-4 py-3 font-medium">
                    {customer.full_name ?? "—"}
                  </td>
                  <td className="px-4 py-3">{customer.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-ink-soft">
                    {new Date(customer.created_at).toLocaleDateString("en-PK")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {customers.length === CUSTOMERS_PAGE_SIZE ? (
        <p className="mt-6 text-sm">
          <Link
            href={`/admin/customers?page=${page + 1}`}
            className="font-medium underline"
          >
            Next page
          </Link>
        </p>
      ) : null}
    </>
  );
}
