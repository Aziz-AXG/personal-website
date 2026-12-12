"use client";

import { Power } from "lucide-react";
import { requestReboot } from "@/lib/boot";

/** Easter egg: replay the boot sequence from the top of the page. */
export function RebootButton() {
  return (
    <button className="foot__reboot" onClick={requestReboot} type="button">
      <Power size={14} aria-hidden="true" />
      Reboot system
    </button>
  );
}
