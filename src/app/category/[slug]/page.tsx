import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactElement } from "react";

import { CatalogPlaceholder } from "@/components/feedback/CatalogPlaceholder";
import { DEPARTMENTS, findDepartment } from "@/constants/departments";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

/*
 * Departments are a fixed list, so unknown slugs are rejected at build level
 * and return a real 404 status. Remove this once categories come from the
 * database (Milestone 1/3) and switch to a query-backed lookup.
 */
export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return DEPARTMENTS.map((department) => ({ slug: department.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const department = findDepartment(slug);

  if (!department) {
    return { title: "Department not found" };
  }

  return {
    title: department.name,
    description: department.description,
    alternates: { canonical: `/category/${department.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: CategoryPageProps): Promise<ReactElement> {
  const { slug } = await params;
  const department = findDepartment(slug);

  if (!department) {
    notFound();
  }

  return <CatalogPlaceholder title={department.name} />;
}
