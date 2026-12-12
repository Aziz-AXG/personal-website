"use client";

import { Power } from "lucide-react";
import { BOOT_STORAGE_KEY } from "@/lib/boot";

/** Easter egg: replay the boot sequence. */
export function RebootButton() {
  return (
    <button
      className="foot__reboot"
      onClick={() => {
        try {
          sessionStorage.removeItem(BOOT_STORAGE_KEY);
        } catch {
          /* ignore */
        }
        window.scrollTo({ top: 0 });
        window.location.reload();
      }}
      type="button"
    >
      <Power size={14} aria-hidden="true" />
      Reboot system
    </button>
  );
}
