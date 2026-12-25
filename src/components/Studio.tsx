"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/client";
import { cheekShades, eyeShades, hairShades, lipShades, skinTones, type Look } from "@/lib/content";
import { paintLook, PhotoProblem, readPhoto, type PhotoReading } from "@/lib/tryon";
import { Portrait } from "./Portrait";

const Swatches = ({ label, list, value, onChange }: { label: string; list: readonly (readonly [string, string])[]; value: string; onChange: (v: string) => void }) => (
  <div role="group" aria-label={label}><p className="font-semibold">{label} <span className="font-normal text-dusk">{list.find(([, h]) => h === value)?.[0]}</span></p>
    <div className="mt-2 flex flex-wrap gap-3">{list.map(([n, h]) => <button key={h} className="swatch" style={{ background: h }} aria-label={n} aria-pressed={h === value} onClick={() => onChange(h)} />)}</div></div>);
const Amount = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => <label className="mt-1 flex items-center gap-3 text-sm"><span className="w-20 shrink-0">Strength</span><input type="range" min={0} max={1} step={0.05} value={value} aria-label={`${label} strength`} onChange={(e) => onChange(+e.target.value)} /></label>;

export function Studio({ start }: { start: Look }) {
  const [look, setLook] = useState(start), [mode, setMode] = useState<"model" | "photo">("model");
  const [photo, setPhoto] = useState<PhotoReading | null>(null), [busy, setBusy] = useState(false), [error, setError] = useState(""), [split, setSplit] = useState(0), [useHair, setUseHair] = useState(false);
  const [name, setName] = useState(""), [saved, setSaved] = useState<{ ok: boolean; text: string; signIn?: boolean } | null>(null);
  const before = useRef<HTMLCanvasElement>(null), after = useRef<HTMLCanvasElement>(null), stage = useRef<HTMLDivElement>(null);
  const set = (p: Partial<Look>) => { setLook((l) => ({ ...l, ...p })); setSaved(null); };
  useEffect(() => {
    if (!photo || mode !== "photo" || !before.current || !after.current) return;
    before.current.width = photo.base.width; before.current.height = photo.base.height; before.current.getContext("2d")!.drawImage(photo.base, 0, 0);
    paintLook(after.current, photo, look, useHair);
  }, [photo, look, mode, useHair]);
  async function choose(file?: File) {
    if (!file) return;
    setBusy(true); setError("");
    try { setPhoto(await readPhoto(file)); setSplit(50); }
    catch (e) { setPhoto(null); if (!(e instanceof PhotoProblem)) console.error(e); setError(e instanceof PhotoProblem ? e.message : "That photo couldn't be read. Try another."); }
    finally { setBusy(false); }
  }
  async function download() {
    let c = after.current;
    if (mode === "model") {
      const svg = stage.current!.querySelector("svg.after")!.cloneNode(true) as SVGElement;
      svg.setAttribute("xmlns", "http://www.w3.org/2000/svg"); svg.setAttribute("width", "1000"); svg.setAttribute("height", "1200");
      const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg.outerHTML); await img.decode();
      c = Object.assign(document.createElement("canvas"), { width: 1000, height: 1200 }); const g = c.getContext("2d")!; g.fillStyle = "#f3b9cc"; g.fillRect(0, 0, 1000, 1200); g.drawImage(img, 0, 0);
    }
    c?.toBlob((b) => { if (!b) return; const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = "eloria-look.png"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
  }
  async function save() {
    try { await api("looks", "POST", { name, look }); setSaved({ ok: true, text: "Look saved to your account." }); setName(""); }
    catch (e) { const signIn = e instanceof ApiError && e.status === 401; setSaved({ ok: false, signIn, text: signIn ? "Sign in to keep looks in your account." : (e as Error).message }); }
  }
  const clip = { clipPath: `inset(0 0 0 ${split}%)` }, ready = mode === "model" || photo;
  return (
    <div className="wrap grid gap-10 pb-20 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <div>
        <div role="group" aria-label="Try looks on" className="flex flex-wrap gap-2"><button className="chip" aria-pressed={mode === "model"} onClick={() => { setMode("model"); setSplit(0); }}>Illustrated model</button><button className="chip" aria-pressed={mode === "photo"} onClick={() => { setMode("photo"); setSplit(50); }}>Your photo</button></div>
        <div ref={stage} className="relative mt-5 grid min-h-80 place-items-center overflow-hidden rounded-[2.5rem_2.5rem_2.5rem_.4rem] bg-rose">
          {mode === "model" ? <div className="relative w-full max-w-lg"><Portrait look={look} bare className="block w-full" /><div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}><Portrait look={look} className="after block w-full" title="Illustrated model wearing your look" /></div></div>
            : photo ? <div className="relative"><canvas ref={before} className="block max-h-[75vh] max-w-full" role="img" aria-label="Your photo without the look" /><canvas ref={after} style={clip} className="absolute inset-0 size-full" role="img" aria-label="Your photo with the look applied" /></div>
            : <div className="max-w-md px-6 py-16 text-center"><h2 className="!text-3xl">Try it on your own face</h2><p className="mt-3">Your photo is read inside this page. It isn't uploaded, stored or seen by the salon.</p></div>}
        </div>
        {ready && <label className="mt-4 flex items-center gap-4 text-sm"><span className="whitespace-nowrap">With look</span><input type="range" min={0} max={99} value={split} aria-label="Compare without and with the look" onChange={(e) => setSplit(+e.target.value)} /><span>Without</span></label>}
        {mode === "photo" && <div className="mt-4"><label className="btn cursor-pointer focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-rani">{busy ? "Reading your photo…" : photo ? "Choose another photo" : "Choose a photo"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} /></label>
          {photo && <button className="btn btn-quiet ml-3" onClick={() => setPhoto(null)}>Remove photo</button>}
          {error && <p role="alert" className="error mt-3">{error}</p>}
          <p className="mt-4 max-w-xl text-sm text-dusk">Colours are placed by face tracking on your device. It is a guide to shade, not a promise of the finished result. Your artist will match everything to your skin in person.</p></div>}
      </div>
      <div className="space-y-7">
        <div><Swatches label="Lips" list={lipShades} value={look.lip} onChange={(lip) => set({ lip })} /><Amount label="Lips" value={look.lipAmount} onChange={(lipAmount) => set({ lipAmount })} /></div>
        <div><Swatches label="Eyes" list={eyeShades} value={look.eye} onChange={(eye) => set({ eye })} /><Amount label="Eyes" value={look.eyeAmount} onChange={(eyeAmount) => set({ eyeAmount })} /></div>
        <div><Swatches label="Cheeks" list={cheekShades} value={look.cheek} onChange={(cheek) => set({ cheek })} /><Amount label="Cheeks" value={look.cheekAmount} onChange={(cheekAmount) => set({ cheekAmount })} /></div>
        <div><Swatches label="Hair colour" list={hairShades} value={look.hair} onChange={(hair) => { set({ hair }); setUseHair(true); }} />
          {mode === "photo" && <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={useHair} onChange={(e) => setUseHair(e.target.checked)} className="size-5 accent-mulberry" />Colour the hair in my photo</label>}</div>
        {mode === "model" && <><div role="group" aria-label="Hair style" className="flex flex-wrap gap-2">{(["waves", "bob", "bun", "braid"] as const).map((h) => <button key={h} className="chip capitalize" aria-pressed={look.hairStyle === h} onClick={() => set({ hairStyle: h })}>{h}</button>)}</div>
          <Swatches label="Skin tone" list={skinTones} value={look.skin} onChange={(skin) => set({ skin })} /></>}
        <div className="flex flex-wrap gap-2">{([["liner", "Eyeliner"], ["bindi", "Bindi"], ...(mode === "model" ? [["jewels", "Bridal jewellery"]] : [])] as [keyof Look, string][]).map(([k, t]) => <button key={k} className="chip" aria-pressed={Boolean(look[k])} onClick={() => set({ [k]: !look[k] })}>{t}</button>)}</div>
        <form onSubmit={(e) => { e.preventDefault(); save(); }} className="border-t border-aubergine/20 pt-6"><label className="field"><span>Name this look</span><input className="input" value={name} maxLength={60} required onChange={(e) => setName(e.target.value)} /></label>
          <div className="mt-3 flex flex-wrap gap-3"><button className="btn">Save look</button><button type="button" className="btn btn-quiet" disabled={!ready} onClick={download}>Download picture</button></div>
          <div role="status" className="mt-3">{saved && <p className={saved.ok ? "" : "error"}>{saved.text} {saved.signIn && <Link className="link" href="/account">Sign in</Link>}</p>}</div>
          <p className="mt-2 text-sm text-dusk">Only the shades are saved, never your photo.</p></form>
        <Link href="/book?service=makeup-lesson" className="link">Learn this look in a one-to-one lesson</Link>
      </div>
    </div>
  );
}
