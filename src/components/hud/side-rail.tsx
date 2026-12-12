/** Fixed vertical HUD text on wide screens. Decorative only. */
export function SideRail({ coordinates }: { coordinates: string }) {
  return (
    <>
      <div className="rail rail--left" aria-hidden="true">
        <span className="rail__tick" />
        <span>{coordinates}</span>
        <span className="rail__dot" />
        <span>Neo-Baghdad · Sector 07</span>
        <span className="rail__tick" />
      </div>
      <div className="rail rail--right" aria-hidden="true">
        <span className="rail__tick" />
        <span>AXG interface · build 2.0.26</span>
        <span className="rail__dot rail__dot--cyan" />
        <span>Signal stable</span>
        <span className="rail__tick" />
      </div>
    </>
  );
}
