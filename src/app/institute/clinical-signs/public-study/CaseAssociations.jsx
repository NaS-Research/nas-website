function RelatedList({items}) {
  return <ul>{items.map(({name, detail, href, badge}) => (
    <li key={name}>
      {href ? <a className="case-related-link" href={href}><strong>{name}</strong></a> : <strong>{name}</strong>}
      {badge && <small className="case-related-type">{badge}</small>}
      {detail && <p>{detail}</p>}
    </li>
  ))}</ul>;
}

export default function CaseAssociations({associatedConditions, medicationTriggers}) {
  const medications = medicationTriggers?.items ?? [];
  if (!associatedConditions?.length && !medications.length) return null;
  return <div className="case-associations">
    {!!associatedConditions?.length && <section>
      <h2>Associated conditions</h2>
      <RelatedList items={associatedConditions} />
    </section>}
    {!!medications.length && <section>
      <h2>{medicationTriggers.heading}</h2>
      <p>{medicationTriggers.note}</p>
      <RelatedList items={medications.slice(0, 5)} />
      {medications.length > 5 && <details className="hives-more">
        <summary>See all {medications.length} examples</summary>
        <RelatedList items={medications.slice(5)} />
      </details>}
    </section>}
  </div>;
}
