import {
  MICROCOPY_CONNECTOR_INVENTORY,
  type LocalConnectorItem,
} from "@/lib/local-connector-inventory";

export function LocalConnectorInventoryPanel({
  items,
}: {
  items: LocalConnectorItem[];
}) {
  return (
    <section
      className="form-panel"
      aria-label={MICROCOPY_CONNECTOR_INVENTORY.title}
      style={{ marginTop: "1rem" }}
    >
      <h2 style={{ fontSize: "1.1rem", marginTop: 0 }}>
        {MICROCOPY_CONNECTOR_INVENTORY.title}
      </h2>
      <p className="hint">{MICROCOPY_CONNECTOR_INVENTORY.hint}</p>
      <ul className="timeline">
        {items.map((item) => (
          <li key={item.id}>
            <strong>{item.name}</strong>{" "}
            <span className="hint">
              · {MICROCOPY_CONNECTOR_INVENTORY.state}: {item.state}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
