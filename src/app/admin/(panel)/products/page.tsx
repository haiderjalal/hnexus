import type { Metadata } from "next";
import Link from "next/link";
import type { ReactElement } from "react";

import { requireAdminSession } from "@/features/admin/auth/requireAdminSession";
import { AdminPageHeader } from "@/features/admin/components/AdminPageHeader";
import { StatusBadge } from "@/features/admin/components/StatusBadge";
import {
  PRODUCTS_PAGE_SIZE,
  listProducts,
  sanitizeSearchTerm,
} from "@/features/admin/data/productRepository";
import { formatPkr } from "@/features/admin/lib/money";
import {
  firstParam,
  parseOneOf,
  parsePage,
} from "@/features/admin/lib/searchParams";
import { buttonClasses } from "@/components/ui/ButtonLink";

export const metadata: Metadata = { title: "Products" };

const STATUS_FILTERS = ["draft", "active", "archived"] as const;

interface ProductsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function ProductsPage({
  searchParams,
}: ProductsPageProps): Promise<ReactElement> {
  const { supabase } = await requireAdminSession();
  const params = await searchParams;
  const query = sanitizeSearchTerm(firstParam(params.q) ?? "");
  const status = parseOneOf(firstParam(params.status), STATUS_FILTERS);
  const page = parsePage(firstParam(params.page));

  const { rows, total } = await listProducts(supabase, { query, status, page });
  const lastPage = Math.max(0, Math.ceil(total / PRODUCTS_PAGE_SIZE) - 1);
  const pageLink = (target: number): string => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (status) search.set("status", status);
    if (target > 0) search.set("page", String(target));
    const qs = search.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <>
      <AdminPageHeader
        title="Products"
        description={`${total} ${total === 1 ? "product" : "products"}${status ? ` · ${status}` : ""}`}
        actions={
          <Link href="/admin/products/new" className={buttonClasses()}>
            New product
          </Link>
        }
      />

      <form className="mb-6 flex flex-wrap items-end gap-3" role="search">
        <div>
          <label htmlFor="q" className="block text-sm font-medium">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Name, SKU, or brand"
            className="mt-1.5 w-64 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label htmlFor="status" className="block text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status ?? ""}
            className="mt-1.5 rounded-lg border border-line bg-surface px-3 py-2.5 text-sm"
          >
            <option value="">All statuses</option>
            {STATUS_FILTERS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={buttonClasses("secondary")}>
          Apply
        </button>
      </form>

      {rows.length === 0 ? (
        <p className="text-ink-soft">
          No products match. Try another search, or create a product.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Products</caption>
            <thead className="border-b border-line text-ink-soft">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Product
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Department
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Price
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
              {rows.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-line last:border-0"
                >
                  <td className="px-4 py-3">
                    <span className="font-medium">{product.name}</span>
                    <span className="block text-xs text-ink-soft">
                      {product.sku ?? "No SKU"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-soft">
                    {product.categories?.[0]?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    {formatPkr(product.price_minor)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={product.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-medium text-ember-deep underline-offset-4 hover:underline"
                    >
                      Edit<span className="sr-only"> {product.name}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > PRODUCTS_PAGE_SIZE ? (
        <nav
          aria-label="Pagination"
          className="mt-6 flex items-center justify-between text-sm"
        >
          {page > 0 ? (
            <Link href={pageLink(page - 1)} className="font-medium underline">
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-ink-soft">
            Page {page + 1} of {lastPage + 1}
          </span>
          {page < lastPage ? (
            <Link href={pageLink(page + 1)} className="font-medium underline">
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
