/** Remounts on every navigation: the page fades up under a passing line of gold. Opacity only, so fixed layers stay put. */
export default function Template({ children }: { children: React.ReactNode }) { return <><span aria-hidden="true" className="pageline" />{children}</>; }
