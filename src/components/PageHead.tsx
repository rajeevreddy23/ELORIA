import type { ReactNode } from "react";
export const PageHead = ({ title, children }: { title: string; children?: ReactNode }) => <div className="wrap pb-10 pt-14 md:pt-20"><h1 className="max-w-4xl">{title}</h1>{children && <div className="lede mt-5">{children}</div>}</div>;
