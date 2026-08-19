"use client";

import { useLyra } from "@/components/lyra/LyraProvider";

export default function ApprovalCard() {
  const { session, approve, reject } = useLyra();
  const pending = session.pendingApproval;
  if (!pending) return null;

  return (
    <aside className="desk-approve" aria-label="Approval required">
      <div className="desk-demo-head">
        <span>APPROVAL · {pending.risk.toUpperCase()}</span>
        <span>{pending.title}</span>
      </div>
      <pre className="desk-approve-preview">{pending.preview}</pre>
      <div className="desk-demo-form">
        <button type="button" className="desk-btn" onClick={() => void approve()}>
          CONFIRM
        </button>
        <button type="button" className="desk-btn" onClick={reject}>
          REJECT
        </button>
      </div>
    </aside>
  );
}
