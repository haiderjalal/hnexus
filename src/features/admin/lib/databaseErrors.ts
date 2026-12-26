/**
 * Maps Postgres/PostgREST errors to messages that are safe to show staff.
 * Raw SQL text, constraint names, and table names are never returned.
 */
interface DatabaseErrorLike {
  code?: string;
  message: string;
}

export function describeDatabaseError(error: unknown): string {
  const details = error as DatabaseErrorLike | null;
  switch (details?.code) {
    case "23505":
      return "That value is already in use. Choose a different one.";
    case "23503":
      return "This item is linked to other records and cannot be changed that way.";
    case "23514":
      return "One of the values breaks a business rule. Check prices, stock, and lengths.";
    case "42501":
      return "You do not have permission to do that.";
    case "22023":
      return details?.message.includes("below zero")
        ? "Stock cannot go below zero."
        : details?.message.includes("Cannot change order status")
          ? "That status change is not allowed from the current status."
          : "That change is not valid. Check the values and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
