import { z } from "zod";

import { isRupeeInput } from "@/features/admin/lib/money";

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => (value === "" ? null : value));
const rupeeField = z
  .string()
  .trim()
  .refine((value) => value === "" || isRupeeInput(value), {
    message: "Enter an amount in rupees, for example 1500 or 1499.50.",
  });

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Enter a slug.")
    .max(80)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens only."),
  description: optionalText(2000),
  sortOrder: z.coerce.number().int().min(0).max(9999),
  isActive: z.boolean(),
});

export const productSchema = z.object({
  categoryId: z.uuid("Choose a department."),
  name: z.string().trim().min(1, "Enter a product name.").max(200),
  slug: z
    .string()
    .trim()
    .min(1, "Enter a slug.")
    .max(80)
    .regex(slugPattern, "Use lowercase letters, numbers, and hyphens only."),
  brand: optionalText(120),
  sku: optionalText(64),
  shortDescription: optionalText(300),
  description: optionalText(10000),
  status: z.enum(["draft", "active", "archived"]),
  priceRupees: z
    .string()
    .trim()
    .refine((value) => isRupeeInput(value), {
      message: "Enter a price in rupees, for example 1500 or 1499.50.",
    }),
  compareAtRupees: rupeeField,
  isFeatured: z.boolean(),
  seoTitle: optionalText(70),
  seoDescription: optionalText(160),
});

export const variantSchema = z
  .object({
    sku: optionalText(64),
    name: optionalText(120),
    optionKey: optionalText(60),
    optionValue: optionalText(120),
    priceRupees: rupeeField,
    stockQuantity: z.coerce.number().int().min(0).max(100000),
  })
  .refine(
    (value) => (value.optionKey === null) === (value.optionValue === null),
    {
      message: "Enter both an option name and its value, or leave both empty.",
      path: ["optionValue"],
    },
  );

export const attributeSchema = z.object({
  key: z.string().trim().min(1, "Enter a name.").max(80),
  value: z.string().trim().min(1, "Enter a value.").max(500),
});

export const imageAltSchema = z.object({
  altText: z
    .string()
    .trim()
    .min(1, "Describe the image for screen readers.")
    .max(250),
});
