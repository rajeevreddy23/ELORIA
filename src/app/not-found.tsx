import Link from "next/link";
import { PageHead } from "@/components/PageHead";
export default function NotFound() { return <><PageHead title="This page isn't here">The link may be old, or the address may have a typo.</PageHead><div className="wrap pb-32"><Link className="btn" href="/">Go to the home page</Link></div></>; }
