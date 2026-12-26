"use client";

import Image from "next/image";
import { useActionState, type ReactElement } from "react";

import {
  deleteProductImageAction,
  setPrimaryImageAction,
} from "@/features/admin/actions/productMediaActions";
import { FormMessage } from "@/features/admin/components/FormMessage";
import { IDLE_ACTION_STATE } from "@/features/admin/lib/actionState";
import { buttonClasses } from "@/components/ui/ButtonLink";

export interface ManagedImage {
  id: string;
  url: string;
  altText: string;
  isPrimary: boolean;
}

interface ImageItemActionsProps {
  productId: string;
  image: ManagedImage;
}

/** One photo with its main-photo and delete controls. */
export function ImageItemActions({
  productId,
  image,
}: ImageItemActionsProps): ReactElement {
  const [primaryState, setPrimaryAction] = useActionState(
    setPrimaryImageAction.bind(null, productId, image.id),
    IDLE_ACTION_STATE,
  );
  const [deleteState, deleteAction] = useActionState(
    deleteProductImageAction.bind(null, productId, image.id),
    IDLE_ACTION_STATE,
  );
  const message = deleteState.message ? deleteState : primaryState;

  return (
    <li className="grid gap-3 rounded-xl border border-line bg-surface p-3">
      <div className="relative aspect-square overflow-hidden rounded-lg bg-clay">
        <Image
          src={image.url}
          alt={image.altText}
          fill
          sizes="(min-width: 768px) 200px, 40vw"
          className="object-cover"
        />
      </div>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium">
          {image.isPrimary ? "Main photo" : "Gallery photo"}
        </span>
      </div>
      <FormMessage state={message} />
      <div className="flex flex-wrap gap-2">
        {image.isPrimary ? null : (
          <form action={setPrimaryAction}>
            <button
              type="submit"
              className={`${buttonClasses("secondary")} min-h-9 px-4 text-xs`}
            >
              Make main
            </button>
          </form>
        )}
        <form action={deleteAction}>
          <button
            type="submit"
            className={`${buttonClasses("secondary")} min-h-9 px-4 text-xs`}
          >
            Delete
          </button>
        </form>
      </div>
    </li>
  );
}
