"use client";
import { useState } from "react";
import { api, ApiError } from "@/lib/client";
export function Enquiry({ kind, date, message = "" }: { kind: "contact" | "bridal"; date?: string; message?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle"), [err, setErr] = useState<{ text: string; field?: string }>();
  if (state === "sent") return <div className="notice" role="status"><h3>Message sent</h3><p className="mt-2">It is in the salon's inbox. They will reply using the phone number or email you gave.</p><button className="link mt-3" onClick={() => setState("idle")}>Send another</button></div>;
  const f = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => <label className="field"><span>{label}</span><input name={name} className="input" required aria-invalid={err?.field === name || undefined} {...props} /></label>;
  return <form className="grid gap-4" onSubmit={async (e) => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); setState("busy"); setErr(undefined);
    try { await api("enquiries", "POST", { kind, ...d, event_date: d.event_date || null }); setState("sent"); } catch (x) { setErr({ text: (x as Error).message, field: x instanceof ApiError ? x.field : undefined }); setState("idle"); }
  }}>
    {f("name", "Your name", { autoComplete: "name" })}<div className="grid gap-4 sm:grid-cols-2">{f("phone", "Phone", { type: "tel", autoComplete: "tel" })}{f("email", "Email", { type: "email", autoComplete: "email" })}</div>
    {kind === "bridal" && <div key={date}>{f("event_date", "Wedding date", { type: "date", required: false, defaultValue: date })}</div>}
    <label className="field"><span>{kind === "bridal" ? "What you have in mind" : "Message"}</span><textarea key={message} name="message" className="input min-h-36" required maxLength={2000} defaultValue={message} /></label>
    {err && <p role="alert" className="error">{err.text}</p>}<button className="btn justify-self-start" disabled={state === "busy"}>{state === "busy" ? "Sending…" : kind === "bridal" ? "Send bridal enquiry" : "Send message"}</button></form>;
}
