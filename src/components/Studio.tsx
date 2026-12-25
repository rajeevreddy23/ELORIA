'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '@/lib/client';
import { COLLECTIONS, LIGHTS, MODELS, SHADES, demoFace, ownFace, render, type Face, type Look } from '@/lib/makeup';
import { Compare, type Mode } from './BeforeAfter';
import { Alert } from './form';

const TABS = ['Looks', 'Lips', 'Eyes', 'Brows', 'Blush', 'Skin', 'Hair', 'Light'] as const;
type Saved = { id: string; name: string; model: string; look: Look & { light?: string } };
const LOCAL = 'eloria-looks';

export function Studio({ signedIn, initialLook, initialModel = 'ivory' }: { signedIn: boolean; initialLook?: Look; initialModel?: string }) {
  const [model, setModel] = useState<string>(initialModel), [face, setFace] = useState<Face | null>(null), [own, setOwn] = useState<Face | null>(null);
  const [look, setLook] = useState<Look>(initialLook ?? COLLECTIONS[0].looks[1].look), [name, setName] = useState(initialLook ? 'Your saved look' : 'Everyday rose');
  const [tab, setTab] = useState<(typeof TABS)[number]>('Looks'), [mode, setMode] = useState<Mode>('slide'), [light, setLight] = useState('day');
  const [busy, setBusy] = useState(''), [error, setError] = useState(''), [note, setNote] = useState(''), [ask, setAsk] = useState(false), [ok, setOk] = useState({ consent: false, adult: false });
  const [saved, setSaved] = useState<Saved[]>([]), [provider, setProvider] = useState<string | null>(null), [ai, setAi] = useState<string | null>(null), [aiOk, setAiOk] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => { if (model === 'own') { setFace(own); return; } let live = true; setError(''); demoFace(model).then(f => live && setFace(f), e => live && setError(e.message)); return () => { live = false; }; }, [model, own]);
  useEffect(() => { setAi(a => { if (a) URL.revokeObjectURL(a); return null; }); }, [look, model]);
  useEffect(() => { api('/api/makeover').then(r => setProvider(r.available ? r.label : null)).catch(() => {}); refresh(); }, []);
  async function refresh() {
    try { if (signedIn) setSaved(await api('/api/account/looks')); else setSaved(JSON.parse(localStorage.getItem(LOCAL) ?? '[]')); } catch { setSaved([]); }
  }
  const change = (patch: Look, label = 'Your own mix') => { setLook(l => ({ ...l, ...patch })); setName(label); };
  async function upload(f?: File) {
    if (!f) return; setBusy('Finding your face. The first time takes a few seconds.'); setError('');
    try { const found = await ownFace(f); setOwn(found); setModel('own'); setAsk(false); }
    catch (e: any) { setError(e.message); }
    finally { setBusy(''); if (file.current) file.current.value = ''; }
  }
  const forget = () => { setOwn(null); setModel('ivory'); setAi(null); setOk({ consent: false, adult: false }); setNote('Your photo has been removed from this page. It was never uploaded.'); };
  async function save() {
    setError(''); const item = { name, model: model === 'own' ? '' : model, look: { ...look, light } };
    // Only the colours are saved, never a photo.
    const clean = Object.fromEntries(Object.entries(item.look).filter(([, v]) => v !== undefined));
    try {
      if (signedIn) await api('/api/account/looks', { ...item, look: clean });
      else localStorage.setItem(LOCAL, JSON.stringify([{ ...item, id: crypto.randomUUID() }, ...saved].slice(0, 30)));
      await refresh(); setNote(signedIn ? 'Saved to your account.' : 'Saved on this device. Log in to keep looks in your account.');
    } catch (e: any) { setError(e.message); }
  }
  async function remove(id: string) {
    try { if (signedIn) await api(`/api/account/looks?id=${id}`, undefined, 'DELETE'); else localStorage.setItem(LOCAL, JSON.stringify(saved.filter(s => s.id !== id))); await refresh(); } catch (e: any) { setError(e.message); }
  }
  function download() {
    if (!face) return; const c = document.createElement('canvas'); render(c, face, look);
    const a = document.createElement('a'); a.href = ai ?? c.toDataURL('image/jpeg', 0.92); a.download = 'eloria-look.jpg'; a.click();
  }
  async function photoreal() {
    if (!own || model !== 'own') return; setBusy(`Sending your photo to ${provider}. This can take a minute.`); setError('');
    try {
      const blob: Blob = await new Promise(r => (own.image as HTMLCanvasElement).toBlob(b => r(b!), 'image/jpeg', 0.92));
      const f = new FormData(); f.append('photo', blob, 'photo.jpg'); f.append('consent', 'yes'); f.append('adult', 'yes');
      const words = (Object.entries(SHADES) as [keyof typeof SHADES, readonly (readonly [string, string])[]][]).flatMap(([k, l]) => { const hit = l.find(s => s[0] === look[k]); return hit ? [`${hit[1]} ${k === 'base' ? 'foundation' : k === 'eye' ? 'eyeshadow' : k === 'lip' ? 'lipstick' : k}`] : []; });
      f.append('look', [...words, look.liner ? 'eyeliner' : '', look.brow ? `${look.brow} brows` : ''].filter(Boolean).join(', ') || 'natural makeup');
      const r = await fetch('/api/makeover', { method: 'POST', body: f }); if (!r.ok) throw new Error((await r.json().catch(() => null))?.error ?? 'The try-on service did not answer.');
      setAi(URL.createObjectURL(await r.blob()));
    } catch (e: any) { setError(e.message); } finally { setBusy(''); }
  }

  const swatches = (key: keyof typeof SHADES, amount: 'lipA' | 'eyeA' | 'blushA' | 'baseA' | 'hairA', preset: number, title: string) => <fieldset><legend className="mb-3 font-medium">{title}</legend>
    <div className="flex flex-wrap gap-3"><button className="swatch bg-white" aria-pressed={!look[key]} onClick={() => change({ [key]: null })} aria-label={`No ${title.toLowerCase()}`}>∅</button>
      {SHADES[key].map(([c, n]) => <button key={c} className="swatch" style={{ background: c }} aria-pressed={look[key] === c} aria-label={n} title={n} onClick={() => change({ [key]: c, [amount]: look[amount] ?? preset })} />)}</div>
    <p className="mt-2 text-mute" aria-live="polite">{SHADES[key].find(s => s[0] === look[key])?.[1] ?? 'None'}</p>
    {look[key] && <label className="mt-3 block">Strength<input type="range" className="amount" min={10} max={100} value={Math.round((look[amount] ?? preset) * 100)} onChange={e => change({ [amount]: +e.target.value / 100 })} /></label>}</fieldset>;

  return <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12">
    <div className="lg:sticky lg:top-24 lg:self-start">
      <div className={`relative mx-auto ${mode === 'side' ? '' : 'max-w-[min(100%,calc(74svh*0.8))]'}`}>
        {face ? <Compare face={face} look={look} light={light} mode={mode} after={ai} label={model === 'own' ? 'Your photo' : `Model ${MODELS.find(m => m[0] === model)?.[1]}`} /> : <div className="soft grid aspect-[4/5] place-items-center bg-blush">Preparing the mirror</div>}
        {busy && <div role="status" className="absolute inset-0 grid place-items-center rounded-[28px] bg-plum/70 p-8 text-center text-pearl backdrop-blur-sm">{busy}</div>}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Comparison view">
        {([['slide', 'Slider'], ['side', 'Side by side'], ['after', 'After only']] as const).map(([m, t]) => <button key={m} className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{t}</button>)}
      </div>
      <p className="mt-3 text-center text-[.95rem] text-mute">{ai ? `Image made by ${provider}. It may not match how real products look on you.` : 'A colour preview drawn on your device. It is not AI and real products will look a little different.'}</p>
    </div>
    <div className="min-w-0">
      <h2 className="h3">Who is in the mirror?</h2>
      <div className="mt-4 flex flex-wrap gap-3">{MODELS.map(([id, n]) => <button key={id} onClick={() => setModel(id)} aria-pressed={model === id} className="group text-center"><span className={`block h-24 w-[76px] overflow-hidden rounded-[22px_5px_22px_5px] ${model === id ? 'ring-2 ring-plum ring-offset-2' : ''}`}><img src={`/models/${id}.jpg`} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" /></span><span className="mt-1 block text-[.95rem]">{n}</span></button>)}
        <button onClick={() => own ? setModel('own') : setAsk(!ask)} aria-pressed={model === 'own'} aria-expanded={!own ? ask : undefined} className={`h-24 w-[108px] rounded-[22px_5px_22px_5px] border border-dashed border-dustydeep px-2 ${model === 'own' ? 'bg-plum text-pearl' : ''}`}>{own ? 'Your photo' : 'Use your photo'}</button></div>
      {own && <button className="link mt-3 py-2" onClick={forget}>Delete my photo</button>}
      <AnimatePresence>{ask && !own && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="soft mt-4 bg-ivory p-5">
        <p>Your photo stays in this browser tab. The colour preview is drawn on your device, nothing is uploaded or stored, and closing the page forgets it. <Link href="/privacy" className="link">How photos are handled</Link></p>
        <label className="mt-3 flex gap-3"><input type="checkbox" className="mt-1.5 h-5 w-5 accent-dustydeep" checked={ok.consent} onChange={e => setOk({ ...ok, consent: e.target.checked })} /><span>I agree to my photo being processed on this device to preview makeup.</span></label>
        <label className="mt-2 flex gap-3"><input type="checkbox" className="mt-1.5 h-5 w-5 accent-dustydeep" checked={ok.adult} onChange={e => setOk({ ...ok, adult: e.target.checked })} /><span>I am over 18, and this is a photo of me or I have permission to use it.</span></label>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id="photo" disabled={!ok.consent || !ok.adult} onChange={e => upload(e.target.files?.[0])} />
        <button className="btn btn-sm mt-4" disabled={!ok.consent || !ok.adult || !!busy} onClick={() => file.current?.click()}>Choose a photo</button></div></motion.div>}</AnimatePresence>
      <div className="mt-3"><Alert>{error}</Alert></div>

      <div role="tablist" aria-label="Makeup controls" className="mt-6 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">{TABS.map(t => <button key={t} role="tab" id={`tab-${t}`} aria-controls="studio-panel" aria-selected={tab === t} className="chip shrink-0" onClick={() => setTab(t)}>{t}</button>)}</div>
      <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} role="tabpanel" id="studio-panel" aria-labelledby={`tab-${tab}`} className="mt-5 min-h-[240px]">
        {tab === 'Looks' && <div className="space-y-5">{COLLECTIONS.map(g => <div key={g.group}><h3 className="mb-2 font-medium">{g.group}</h3><div className="flex flex-wrap gap-2">{g.looks.map(l => <button key={l.name} className="chip" aria-pressed={name === l.name} onClick={() => { setLook(l.look); setName(l.name); }}><span aria-hidden="true" className="h-4 w-4 rounded-full" style={{ background: l.look.lip ?? '#ccc' }} />{l.name}</button>)}</div></div>)}<button className="link py-2" onClick={() => { setLook({}); setName('Bare face'); }}>Take everything off</button></div>}
        {tab === 'Lips' && swatches('lip', 'lipA', 0.65, 'Lipstick')}
        {tab === 'Eyes' && <div className="space-y-6">{swatches('eye', 'eyeA', 0.55, 'Eyeshadow')}<label className="block">Eyeliner and wing<input type="range" className="amount" min={0} max={100} value={Math.round((look.liner ?? 0) * 100)} onChange={e => change({ liner: +e.target.value / 100 })} /></label></div>}
        {tab === 'Brows' && <fieldset><legend className="mb-3 font-medium">Eyebrow style</legend><div className="flex flex-wrap gap-2">{([[null, 'Natural'], ['soft', 'Softly filled'], ['arched', 'Arched'], ['bold', 'Bold']] as const).map(([v, t]) => <button key={t} className="chip" aria-pressed={(look.brow ?? null) === v} onClick={() => change({ brow: v, browA: look.browA ?? 0.45 })}>{t}</button>)}</div>{look.brow && <label className="mt-4 block">Depth<input type="range" className="amount" min={10} max={100} value={Math.round((look.browA ?? 0.45) * 100)} onChange={e => change({ browA: +e.target.value / 100 })} /></label>}</fieldset>}
        {tab === 'Blush' && swatches('blush', 'blushA', 0.4, 'Blush')}
        {tab === 'Skin' && swatches('base', 'baseA', 0.3, 'Foundation')}
        {tab === 'Hair' && <>{swatches('hair', 'hairA', 0.55, 'Hair colour')}<p className="mt-3 text-[.95rem] text-mute">Very light shades on dark hair need lifting in the salon. Ask us about a consultation.</p></>}
        {tab === 'Light' && <fieldset><legend className="mb-3 font-medium">See it under different light</legend><div className="flex flex-wrap gap-2">{LIGHTS.map(([id, t]) => <button key={id} className="chip" aria-pressed={light === id} onClick={() => setLight(id)}>{t}</button>)}</div></fieldset>}
      </motion.div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <button className="btn btn-sm" onClick={save} disabled={!face}>Save this look</button><button className="btn btn-sm btn-line" onClick={download} disabled={!face}>Download</button><Link href={`/book?service=${/bride/i.test(name) ? 'bridal-makeup' : 'party-makeup'}`} className="link py-2">Book this with an artist</Link>
      </div>
      <p role="status" className="mt-2 text-mute">{note}</p>
      {provider && model === 'own' && <div className="soft mt-4 bg-lavender/30 p-5"><h3 className="h3">Photorealistic try-on</h3><p className="mt-2">This sends your photo to {provider} to make a new image. We do not store it.</p>
        <label className="mt-3 flex gap-3"><input type="checkbox" className="mt-1.5 h-5 w-5 accent-dustydeep" checked={aiOk} onChange={e => setAiOk(e.target.checked)} /><span>I agree to my photo being sent to {provider}.</span></label><button className="btn btn-sm mt-4" disabled={!aiOk || !!busy} onClick={photoreal}>Create the image</button></div>}
      {!provider && <p className="mt-4 text-[.95rem] text-mute">Photorealistic try-on is not connected on this site yet, so the studio shows colour previews only.</p>}
      <section className="mt-8" aria-label="Saved looks"><h2 className="h3">Your saved looks</h2>{saved.length === 0 ? <p className="mt-2 text-mute">Nothing saved yet. Make a look you like and save it.</p> :
        <ul className="mt-3 divide-y divide-line">{saved.map(s => <li key={s.id} className="flex items-center gap-3 py-2"><span aria-hidden="true" className="h-6 w-6 rounded-full" style={{ background: s.look.lip ?? '#dfbfb1' }} /><span className="mr-auto">{s.name}</span><button className="chip" onClick={() => { const { light: l, ...rest } = s.look; setLook(rest); setName(s.name); setLight(l ?? 'day'); if (s.model) setModel(s.model); }} aria-label={`Wear ${s.name}`}>Wear</button><button className="chip" onClick={() => remove(s.id)} aria-label={`Delete ${s.name}`}>Delete</button></li>)}</ul>}</section>
    </div>
  </div>;
}
