import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { SkinDiscovery } from "@/components/SkinDiscovery";
export const metadata: Metadata = { title: "Skin and ingredients" };
export default function Page() { return <><PageHead title="What is in the bottle">Start with how your skin feels most days. We will show which ingredients tend to suit it.</PageHead><SkinDiscovery /></>; }
