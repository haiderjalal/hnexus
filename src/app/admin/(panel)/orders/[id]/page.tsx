import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { OrderStatusForm } from "@/features/admin/components/OrderStatusForm";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import { getOrderDetail } from "@/features/admin/data/orderRepository";
import { formatPkr } from "@/features/admin/lib/money";
import {
  ORDER_STATUS_LABELS,
  type OrderStatus,
} from "@/features/admin/lib/orderStatus";
import { isUuid } from "@/features/admin/lib/formErrors";

export const metadata: Metadata = { title: "Order" };

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

export default async function OrderDetailPage({
  params,
}: OrderPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const order = await getOrderDetail(supabase, id);
  if (!order) notFound();

  const status = order.status as OrderStatus;
  const events = [...order.order_events].sort((a, b) =>
    a.created_at.localeCompare(b.created_at),
  );
  const address = order.shipping_address_snapshot;

  return (
    <>
      <AdminPageHeader
        title={`Order ${order.order_number}`}
        description={`Placed ${new Date(order.created_at).toLocaleString("en-PK")}`}
        actions={
          <StatusBadge
            status={order.status}
            label={ORDER_STATUS_LABELS[status] ?? order.status}
          />
        }
      />

      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div className="grid gap-8">
          <section
            aria-labelledby="items-heading"
            className="rounded-xl border border-line bg-surface"
          >
            <h2
              id="items-heading"
              className="border-b border-line px-5 py-4 font-medium"
            >
              Items
            </h2>
            <ul className="divide-y divide-line">
              {order.order_items.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap justify-between gap-4 px-5 py-4 text-sm"
                >
                  <div>
                    <p className="font-medium">{item.product_name_snapshot}</p>
                    <p className="text-ink-soft">
                      {item.sku_snapshot ?? "No SKU"} ·{" "}
                      {formatPkr(item.unit_price_minor)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-medium">
                    {formatPkr(item.line_total_minor)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="grid gap-2 border-t border-line px-5 py-4 text-sm">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd>{formatPkr(order.subtotal_minor)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Discount</dt>
                <dd>{formatPkr(order.discount_minor)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping</dt>
                <dd>{formatPkr(order.shipping_minor)}</dd>
              </div>
              <div className="flex justify-between text-base font-medium">
                <dt>Total</dt>
                <dd>{formatPkr(order.total_minor)}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="history-heading"
            className="rounded-xl border border-line bg-surface p-5"
          >
            <h2 id="history-heading" className="mb-4 font-medium">
              History
            </h2>
            {events.length === 0 ? (
              <p className="text-sm text-ink-soft">No status changes yet.</p>
            ) : (
              <ol className="grid gap-3 text-sm">
                {events.map((event) => (
                  <li key={event.id}>
                    <span className="font-medium">
                      {event.old_status
                        ? `${ORDER_STATUS_LABELS[event.old_status as OrderStatus] ?? event.old_status} → `
                        : ""}
                      {ORDER_STATUS_LABELS[event.new_status as OrderStatus] ??
                        event.new_status}
                    </span>
                    <span className="block text-ink-soft">
                      {new Date(event.created_at).toLocaleString("en-PK")}
                      {event.note ? ` · ${event.note}` : ""}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="grid content-start gap-8">
          <section
            aria-labelledby="customer-heading"
            className="rounded-xl border border-line bg-surface p-5 text-sm"
          >
            <h2 id="customer-heading" className="mb-3 font-medium">
              Customer
            </h2>
            <p>{address.recipient_name ?? "—"}</p>
            <p>{order.phone}</p>
            {order.email ? <p>{order.email}</p> : null}
            <address className="mt-3 not-italic text-ink-soft">
              {[
                address.address_line_1,
                address.address_line_2,
                address.city,
                address.region,
                address.postal_code,
                address.country_code,
              ]
                .filter(Boolean)
                .map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
            </address>
            {order.customer_note ? (
              <p className="mt-4 border-t border-line pt-4 text-ink-soft">
                Note: {order.customer_note}
              </p>
            ) : null}
            <p className="mt-4 border-t border-line pt-4 text-ink-soft">
              Payment:{" "}
              {order.payment_method === "cod"
                ? "Cash on delivery"
                : "Bank transfer"}{" "}
              · {order.payment_status}
            </p>
          </section>

          <section
            aria-labelledby="status-heading"
            className="rounded-xl border border-line bg-surface p-5"
          >
            <h2 id="status-heading" className="mb-4 font-medium">
              Update status
            </h2>
            <OrderStatusForm orderId={order.id} currentStatus={status} />
          </section>
        </div>
      </div>
    </>
  );
}
