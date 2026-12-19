import { naira } from "@/lib/data";

/** A real price once she sets one; until then, where to ask. */
export default function Price({ value, unit }: { value?: number; unit?: string }) {
  if (typeof value === "number") {
    return (
      <span className="price">
        {naira(value)}
        {unit ? <span className="price__unit"> {unit}</span> : null}
      </span>
    );
  }
  return <span className="price price--ask">Price on WhatsApp</span>;
}
