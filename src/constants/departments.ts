/** Colour family used for a department's placeholder tile until photography exists. */
export type DepartmentTone = "slate" | "clay" | "sage";

export interface Department {
  slug: string;
  name: string;
  description: string;
  tone: DepartmentTone;
}

/*
 * The three merchandising departments. Static for now; they move into the
 * categories table in Milestone 1 and this list is then replaced by a query.
 */
export const DEPARTMENTS: readonly Department[] = [
  {
    slug: "electronics",
    name: "Electronics",
    description: "Audio, computing and smart devices for everyday use.",
    tone: "slate",
  },
  {
    slug: "home-decor",
    name: "Home Décor",
    description: "Objects and textiles that make a room feel finished.",
    tone: "clay",
  },
  {
    slug: "kitchen-accessories",
    name: "Kitchen Accessories",
    description: "Tools and serveware for cooking and entertaining.",
    tone: "sage",
  },
] as const;

export function findDepartment(slug: string): Department | undefined {
  return DEPARTMENTS.find((department) => department.slug === slug);
}
