import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import {
  ORDERS_PAGE_SIZE,
  listOrders,
} from "@/features/admin/data/orderRepository";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "@/features/admin/lib/orderStatus";
import { formatPkr } from "@/features/admin/lib/money";
import {
  firstParam,
  parseOneOf,
  parsePage,
} from "@/features/admin/lib/searchParams";

export const metadata: Metadata = { title: "Orders" };

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OrdersPage({
  searchParams,
}: OrdersPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const params = await searchParams;
  const status = parseOneOf(firstParam(params.status), ORDER_STATUSES);
  const page = parsePage(firstParam(params.page));
  const { rows, total } = await listOrders(supabase, { status, page });
  const lastPage = Math.max(0, Math.ceil(total / ORDERS_PAGE_SIZE) - 1);

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description={`${total} ${total === 1 ? "order" : "orders"}`}
      />

      <nav
        aria-label="Filter by status"
        className="mb-6 flex flex-wrap gap-2 text-sm"
      >
        <Link
          href="/admin/orders"
          className={`rounded-full border px-3 py-1.5 ${status ? "border-line" : "border-ink font-medium"}`}
        >
          All
        </Link>
        {ORDER_STATUSES.map((option) => (
          <Link
            key={option}
            href={`/admin/orders?status=${option}`}
            aria-current={status === option ? "page" : undefined}
            className={`rounded-full border px-3 py-1.5 ${status === option ? "border-ink font-medium" : "border-line"}`}
          >
            {ORDER_STATUS_LABELS[option]}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <p className="text-ink-soft">No orders in this view yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Orders</caption>
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Order
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Placed
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Phone
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Total
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Status
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-4 py-3 font-medium">
                    {order.order_number}
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {new Date(order.created_at).toLocaleDateString("en-PK")}
                  </td>
                  <td className="px-4 py-3">{order.phone}</td>
                  <td className="px-4 py-3">{formatPkr(order.total_minor)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge
                      status={order.status}
                      label={
                        ORDER_STATUS_LABELS[
                          order.status as keyof typeof ORDER_STATUS_LABELS
                        ] ?? order.status
                      }
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="font-medium text-ember-deep underline-offset-4 hover:underline"
                    >
                      Open
                      <span className="sr-only">
                        {" "}
                        order {order.order_number}
                      </span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > ORDERS_PAGE_SIZE ? (
        <nav
          aria-label="Pagination"
          className="mt-6 flex items-center justify-between text-sm"
        >
          {page > 0 ? (
            <Link
              href={`/admin/orders?page=${page - 1}`}
              className="font-medium underline"
            >
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-ink-soft">
            Page {page + 1} of {lastPage + 1}
          </span>
          {page < lastPage ? (
            <Link
              href={`/admin/orders?page=${page + 1}`}
              className="font-medium underline"
            >
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </>
  );
}
