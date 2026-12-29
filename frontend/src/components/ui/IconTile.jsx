// A professional icon badge: gradient tile with a white glyph. tone: "", blue, amber, rose, violet, teal, slate, green
export default function IconTile({ icon, tone = "", size = 44 }) {
  return (
    <span className={"it " + tone} style={{ width: size, height: size, fontSize: Math.round(size * 0.52) }} aria-hidden="true">
      {icon}
    </span>
  );
}
