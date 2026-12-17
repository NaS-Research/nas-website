function EvidenceList({items}) {
  return <ul>{items.map(({name, detail, label, href}) => (
    <li key={name}>
      <strong>{name}</strong>
      {detail && <p>{detail}</p>}
      <a href={href} rel="noreferrer">{label}</a>
    </li>
  ))}</ul>;
}

export default function CaseAssociations({associatedConditions, medicationTriggers}) {
  if (!associatedConditions?.length && !medicationTriggers?.items?.length) return null;
  return <div className="case-associations">
    {!!associatedConditions?.length && <section>
      <h2>Associated conditions</h2>
      <EvidenceList items={associatedConditions} />
    </section>}
    {!!medicationTriggers?.items?.length && <section>
      <h2>{medicationTriggers.heading}</h2>
      <p>{medicationTriggers.note}</p>
      <EvidenceList items={medicationTriggers.items} />
    </section>}
  </div>;
}
