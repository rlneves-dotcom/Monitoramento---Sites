import type { JsonLdGraph } from "@/lib/public-json-ld";
import { serializeJsonLd } from "@/lib/public-json-ld";

/** Emite application/ld+json factual (SPRINT-092). */
export function JsonLd({ data }: { data: JsonLdGraph }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
