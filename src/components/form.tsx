'use client';
import { useId, useState, type FormEvent, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
type Extra = { label: string; hint?: string; error?: string };
export function Field({ label, hint, error, className = '', ...p }: Extra & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return <div className={className}><label htmlFor={id} className="mb-1.5 block font-medium">{label}{!p.required && <span className="font-normal opacity-70"> (optional)</span>}</label>
    <input id={id} className="field" aria-invalid={!!error} aria-describedby={hint || error ? id + 'h' : undefined} {...p} />{(error || hint) && <p id={id + 'h'} className={`mt-1.5 text-[.95rem] ${error ? 'bad' : 'opacity-75'}`}>{error || hint}</p>}</div>;
}
export function Area({ label, hint, error, className = '', ...p }: Extra & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return <div className={className}><label htmlFor={id} className="mb-1.5 block font-medium">{label}{!p.required && <span className="font-normal opacity-70"> (optional)</span>}</label>
    <textarea id={id} rows={4} className="field" aria-invalid={!!error} aria-describedby={hint || error ? id + 'h' : undefined} {...p} />{(error || hint) && <p id={id + 'h'} className={`mt-1.5 text-[.95rem] ${error ? 'bad' : 'opacity-75'}`}>{error || hint}</p>}</div>;
}
export const Alert = ({ children }: { children?: ReactNode }) => <div role="alert">{children ? <p className="bad rounded-lg bg-[#97203a]/8 px-4 py-3 font-medium">{children}</p> : null}</div>;
/** Runs one submission at a time and keeps the message, or the field it belongs to. */
export function useSubmit(fn: (f: Record<string, string>) => Promise<void>) {
  const [busy, setBusy] = useState(false), [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); if (busy) return; setBusy(true); setError(null);
    const form = e.currentTarget;
    try { await fn(Object.fromEntries(new FormData(form)) as Record<string, string>); }
    catch (x: any) { setError({ message: x.message, field: x.field }); (form.elements.namedItem(x.field ?? '') as HTMLElement | null)?.focus?.(); }
    finally { setBusy(false); }
  };
  const err = (name: string) => error?.field === name ? error.message : undefined;
  return { busy, onSubmit, err, setError, general: error && !error.field ? error.message : undefined, message: error?.message };
}
