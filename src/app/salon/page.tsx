import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { SalonTour } from "@/components/SalonTour";
export const metadata: Metadata = { title: "Walk through the salon" };
export default function Page() { return <><PageHead title="Walk through before you visit">This is a 3D design concept of the lounge, not a photograph of the finished space.</PageHead><SalonTour /></>; }
