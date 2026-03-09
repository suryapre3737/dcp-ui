import { useState } from "react";
import { IconChevron } from "./Icons";

export default function Collapsible({ icon, label, sublabel, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="collapsible">
      <div className="collapsible-header" onClick={() => setOpen((o) => !o)}>
        <div className="collapsible-title">
          <div className="collapsible-icon">{icon}</div>
          <div>
            <div className="collapsible-label">{label}</div>
            {sublabel && <div className="collapsible-sublabel">{sublabel}</div>}
          </div>
        </div>
        <IconChevron open={open} />
      </div>
      <div className={`collapsible-body${open ? " open" : ""}`}>
        <div className="collapsible-inner">{children}</div>
      </div>
    </div>
  );
}
