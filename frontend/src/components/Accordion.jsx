import { useState } from "react";
import { cn } from "../lib/cn";

export default function Accordion({ title, badge, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-200 rounded-xl bg-white overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-4 text-left bg-slate-50/70 hover:bg-slate-100/80 transition cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-900 text-sm sm:text-base">{title}</span>
          {badge}
        </div>
        <span
          className={cn(
            "text-slate-500 font-bold text-lg transition-transform duration-200",
            open && "rotate-180"
          )}
        >
          ⌄
        </span>
      </button>
      {open && <div className="p-5 border-t border-slate-200 space-y-4">{children}</div>}
    </div>
  );
}
