import type { Metadata } from "next";
import { Enquiry } from "@/components/Enquiry";
import { PageHead } from "@/components/PageHead";
import { clock, dayNames, salon } from "@/lib/content";
export const metadata: Metadata = { title: "Contact and hours" };
export default function Page() {
  return <><PageHead title="Contact and hours" /><div className="wrap grid gap-14 pb-24 lg:grid-cols-2"><div><h2 className="!text-3xl">Send a message</h2><p className="mb-6 mt-2 text-dusk">For appointments, booking online is quicker.</p><Enquiry kind="contact" /></div>
    <div className="space-y-10"><section><h2 className="!text-3xl">Hours</h2><table className="mt-4 w-full max-w-sm"><tbody>{salon.hours.map((h, i) => <tr key={i} className="border-b border-aubergine/15"><th scope="row" className="py-2 text-left font-normal">{dayNames[i]}</th><td className="text-right">{h ? `${clock(h[0])} to ${clock(h[1])}` : "Closed"}</td></tr>)}</tbody></table></section>
      <section><h2 className="!text-3xl">Find us</h2>{salon.address ? <p className="mt-3 whitespace-pre-line">{salon.address}</p> : <p className="mt-3">The address will be published here before opening.</p>}{salon.phone ? <p className="mt-2"><a className="link" href={`tel:${salon.phone.replace(/\s/g, "")}`}>{salon.phone}</a></p> : <p className="mt-2">There is no phone line yet. Use the form and leave a number.</p>}{salon.email && <p className="mt-2"><a className="link" href={`mailto:${salon.email}`}>{salon.email}</a></p>}</section></div></div></>;
}
