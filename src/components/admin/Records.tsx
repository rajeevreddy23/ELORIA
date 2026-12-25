'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/client';
import { RESOURCES, type Field } from '@/lib/admin-resources';
import { dayOf, inr, photo, shortDate, timeOf, when } from '@/lib/format';
import { Alert } from '../form';

type Row = Record<string, any>;
const local = (v: string) => v ? `${dayOf(v)}T${timeOf(v)}` : '';
/** One list-and-form screen, driven by the descriptions in admin-resources. */
export function Records({ name, staff }: { name: string; staff: { id: string; name: string }[] }) {
  const r = RESOURCES[name], url = `/api/admin/${name}`;
  const [rows, setRows] = useState<Row[] | null>(null), [edit, setEdit] = useState<Row | null>(null), [isNew, setNew] = useState(false), [error, setError] = useState(''), [note, setNote] = useState(''), [busy, setBusy] = useState(false), [find, setFind] = useState('');
  const load = useCallback(() => api<Row[]>(url).then(setRows, e => { setError(e.message); setRows([]); }), [url]);
  useEffect(() => { load(); }, [load]);
  const open = (row: Row | null) => {
    setError(''); setNote(''); setNew(!row);
    const base: Row = row ? { ...row } : Object.fromEntries(r.fields.map(f => [f.key, f.type === 'bool' ? f.key !== 'is_sample' && f.key !== 'client_permission' : f.type === 'select' ? f.options![0] : f.type === 'list' ? [] : f.type === 'staff' ? staff[0]?.id ?? '' : '']));
    r.fields.forEach(f => { if (f.type === 'datetime') base[f.key] = local(base[f.key]); });
    setEdit(base); setTimeout(() => document.getElementById('editor')?.scrollIntoView({ block: 'nearest' }), 50);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!edit) return; setBusy(true); setError('');
    try {
      const body = Object.fromEntries(r.fields.filter(f => isNew || !f.onCreate).map(f => [f.key, edit[f.key]]));
      if (isNew) await api(url, body); else await api(url, { _pk: String(edit[r.pk]), ...body }, 'PATCH');
      setEdit(null); setNote('Saved.'); await load();
    } catch (x: any) { setError(x.message); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!edit || !confirm('Delete this record? This cannot be undone.')) return; setBusy(true); setError('');
    try { await api(`${url}?id=${encodeURIComponent(edit[r.pk])}`, undefined, 'DELETE'); setEdit(null); setNote('Deleted.'); await load(); } catch (x: any) { setError(x.message); } finally { setBusy(false); }
  };
  const upload = async (key: string, file?: File) => {
    if (!file) return; setBusy(true); setError('');
    const f = new FormData(); f.append('file', file);
    try { const { url } = await api('/api/admin/upload', f); setEdit(x => x && { ...x, [key]: url }); } catch (x: any) { setError(x.message); } finally { setBusy(false); }
  };
  const show = (f: Field, v: any) => f.type === 'bool' ? (v ? 'Yes' : 'No') : f.type === 'staff' ? staff.find(s => s.id === v)?.name ?? v : f.type === 'datetime' ? v && when(v) : f.type === 'image' ? v ? <img src={photo(v)} alt="" className="h-12 w-12 rounded-lg object-cover" /> : '' : ['price', 'amount'].includes(f.key) && v !== null ? inr(v) : String(v ?? '');
  const EXTRA: Record<string, (v: any) => string> = { total: inr, estimate: v => v === null ? '' : inr(v), created_at: shortDate, selection: v => Object.entries(v ?? {}).filter(([, x]) => x && (!Array.isArray(x) || x.length)).map(([k, x]) => k === 'options' ? '' : `${k}: ${Array.isArray(x) ? x.join(', ') : x}`).filter(Boolean).join('; '), staff_id: v => staff.find(s => s.id === v)?.name ?? v };
  const extra = (k: string, v: any) => v === null || v === undefined ? '' : EXTRA[k] ? EXTRA[k](v) : String(v);
  const cols: { key: string; label: string; cell: (row: Row) => React.ReactNode }[] = [
    ...(r.readonly ?? []).filter(k => !['message', 'selection', 'body', 'phone', 'email'].includes(k) || name === 'customers').map(k => ({ key: k, label: k.replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()), cell: (row: Row) => extra(k, row[k]) })),
    ...r.fields.filter(f => !f.hideInTable).map(f => ({ key: f.key, label: f.label, cell: (row: Row) => show(f, row[f.key]) }))];
  const list = rows?.filter(row => !find || JSON.stringify(row).toLowerCase().includes(find.toLowerCase()));

  const input = (f: Field) => {
    const v = edit![f.key], set = (x: unknown) => setEdit({ ...edit!, [f.key]: x }), id = 'f-' + f.key;
    if (f.onCreate && !isNew) return null;
    return <div key={f.key} className={f.type === 'long' || f.type === 'list' || f.type === 'image' ? 'sm:col-span-2' : ''}>
      {f.type === 'bool' ? <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="h-5 w-5 accent-dustydeep" checked={!!v} onChange={e => set(e.target.checked)} />{f.label}</label> : <>
        <label htmlFor={id} className="mb-1 block font-medium">{f.label}</label>
        {f.type === 'long' ? <textarea id={id} className="field" rows={4} value={v ?? ''} onChange={e => set(e.target.value)} />
          : f.type === 'list' ? <textarea id={id} className="field" rows={4} value={(v ?? []).join('\n')} onChange={e => set(e.target.value.split('\n'))} />
          : f.type === 'select' || f.type === 'staff' ? <select id={id} className="field" value={v ?? ''} onChange={e => set(e.target.value)}>{f.type === 'staff' ? staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>) : f.options!.map(o => <option key={o}>{o}</option>)}</select>
          : f.type === 'image' ? <div className="flex flex-wrap items-center gap-3">{v && <img src={photo(v)} alt="" className="h-20 w-20 rounded-xl object-cover" />}<input id={id} className="field !w-auto grow" value={v ?? ''} onChange={e => set(e.target.value)} placeholder="Upload, or type a photo name" /><label className="chip has-focus-visible:outline-2">Upload<input type="file" accept="image/*" className="sr-only" onChange={e => upload(f.key, e.target.files?.[0])} /></label></div>
          : <input id={id} className="field" type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : f.type === 'datetime' ? 'datetime-local' : 'text'} min={f.type === 'number' ? 0 : undefined} required={f.required} value={v ?? ''} onChange={e => set(e.target.value)} />}
      </>}</div>;
  };
  return <div>
    {r.note && <p className="max-w-[70ch] text-mute">{r.note}</p>}
    <div className="mt-4 flex flex-wrap items-center gap-3">{r.create && <button className="btn btn-sm" onClick={() => open(null)}>Add new</button>}<input type="search" className="field !min-h-11 !w-60" placeholder="Search" aria-label="Search this list" value={find} onChange={e => setFind(e.target.value)} /><span role="status" className="text-dustydeep">{note}</span></div>
    {edit && <form id="editor" onSubmit={save} className="page-in soft mt-6 bg-ivory p-6">
      <h2 className="h3">{isNew ? 'New record' : `Edit ${edit.name ?? edit.title ?? edit.ref ?? edit.code ?? edit.key ?? edit.author ?? ''}`}</h2>
      {!isNew && r.readonly && <dl className="mt-3 grid gap-x-6 gap-y-2 sm:grid-cols-2">{r.readonly.map(k => <div key={k}><dt className="text-sm capitalize text-mute">{k.replace(/_/g, ' ')}</dt><dd className="break-words">{extra(k, edit[k])}</dd></div>)}</dl>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{r.fields.map(input)}</div>
      <div className="mt-4"><Alert>{error}</Alert></div>
      <div className="mt-5 flex flex-wrap gap-3"><button className="btn btn-sm" disabled={busy}>{busy ? 'Working' : 'Save'}</button><button type="button" className="chip" onClick={() => setEdit(null)}>Close</button>{!isNew && r.remove && <button type="button" className="chip ml-auto !border-[#97203a] text-[#97203a]" disabled={busy} onClick={remove}>Delete</button>}</div></form>}
    {!edit && <div className="mt-3"><Alert>{error}</Alert></div>}
    {!list ? <p role="status" className="mt-6 text-mute">Loading</p> : !list.length ? <p className="soft mt-6 bg-ivory p-8">{find ? 'Nothing matches that search.' : r.blank ?? 'Nothing here yet.'}</p> :
      <div className="relative mt-6 overflow-x-auto"><table className="w-full text-left"><thead><tr className="border-b border-gold">{cols.map(c => <th key={c.key} className="whitespace-nowrap py-2 pr-5 font-semibold">{c.label}</th>)}<th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{list.map(row => <tr key={String(row[r.pk])} className="border-b border-line hover:bg-ivory">{cols.map(c => <td key={c.key} className="max-w-[260px] truncate py-2 pr-5">{c.cell(row)}</td>)}<td className="py-1.5 text-right"><button className="chip !min-h-10" onClick={() => open(row)} aria-label={`Edit ${row.name ?? row.title ?? row.ref ?? row.code ?? row.key ?? row.author ?? ''}`}>Edit</button></td></tr>)}</tbody></table></div>}
  </div>;
}
