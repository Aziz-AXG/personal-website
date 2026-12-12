import { ArrowUp } from "lucide-react";
import { Barcode } from "@/components/fx/barcode";
import { RebootButton } from "./reboot-button";

export function Footer({ name, year }: { name: string; year: number }) {
  return (
    <footer className="foot">
      <div className="container foot__inner">
        <div className="foot__brand">
          <span className="brand__mark" aria-hidden="true">
            AXG
          </span>
          <div>
            <p>
              © {year} {name}
            </p>
            <p className="foot__dim">
              Built with Next.js · TypeScript · Tailwind CSS
            </p>
          </div>
        </div>

        <div className="foot__code" aria-hidden="true">
          <Barcode value="AXG-SYSTEM-INTERFACE" className="foot__barcode" />
          <span lang="ar" dir="rtl">
            بغداد
          </span>
        </div>

        <div className="foot__actions">
          <RebootButton />
          <a className="foot__top" href="#boot">
            <ArrowUp size={14} aria-hidden="true" />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
