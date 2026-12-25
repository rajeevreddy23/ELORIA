import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Quiz } from "@/components/Quiz";
export const metadata: Metadata = { title: "Find your visit" };
export default function Page() { return <><PageHead title="Find your visit" /><Quiz /></>; }
