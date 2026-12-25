"use client";
import { PageHead } from "@/components/PageHead";
export default function ErrorPage({ reset }: { reset: () => void }) { return <><PageHead title="This page didn't load">The salon's records may be out of reach for a moment.</PageHead><div className="wrap pb-32"><button className="btn" onClick={reset}>Try again</button></div></>; }
