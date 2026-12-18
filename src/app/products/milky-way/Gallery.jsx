"use client";

import Link from "next/link";
import { useState } from "react";

export default function Gallery({ models }) {
  const [active, select] = useState("All");
  const categories = ["All", ...new Set(models.map(item => item.group))];
  const visible = active === "All" ? models : models.filter(item => item.group === active);
  return <section aria-labelledby="models-title" className="mw-gallery">
    <div className="mw-heading">
      <h2 id="models-title">Explore the models</h2>
      <span role="status">{visible.length} models</span>
    </div>
    <div role="group" aria-label="Filter models" className="mw-filters">
      {categories.map(category => <button key={category} type="button" aria-pressed={active === category}
        onClick={() => select(category)}>{category}</button>)}
    </div>
    <ul className="mw-grid">
      {visible.map(({id, title, kind, image, href}) => <li key={id} data-model={id}>
        <Link href={href} prefetch={false} aria-label={title + ", " + kind + ". Open in 3D Studio"}>
          <div><img src={image} alt="" width="480" height="380" decoding="async" loading="lazy" /></div>
          <h3>{title}</h3><p>{kind}</p>
        </Link>
      </li>)}
    </ul>
  </section>;
}
