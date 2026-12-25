import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHead } from "@/components/PageHead";
export const metadata: Metadata = { title: "Looks" };
export default function Page() { return <><PageHead title="Six looks to start from">These are illustrations of ideas, not photographs of clients. Open any of them in the studio and change it.</PageHead><GalleryGrid /></>; }
