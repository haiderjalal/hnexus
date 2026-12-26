/** Storage bucket holding product photography. Must match 0005_admin.sql. */
export const PRODUCT_MEDIA_BUCKET = "product-media";

/** Public URL for a stored image path. Paths are random UUID names. */
export function productMediaUrl(baseUrl: string, storagePath: string): string {
  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/${PRODUCT_MEDIA_BUCKET}/${storagePath}`;
}
