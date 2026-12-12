"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { getModelOfTheDay } from "@/lib/anatomy-studio/model-of-the-day.mjs";

export default function HomeModelOfDay({ models, initialModel }) {
  const [model, setModel] = useState(initialModel);

  useEffect(() => {
    const update = () => setModel(getModelOfTheDay(models));
    update();
    const timer = window.setInterval(update, 30_000);
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [models]);

  if (!model) return null;

  return (
    <section className="nas-shell home-model-of-day" aria-labelledby="home-model-title" data-model={model.id}>
      <div className="home-model-card">
        <div className="home-model-copy">
          <p className="nas-kicker">Model of the Day</p>
          <h2 id="home-model-title">{model.title}</h2>
          <p className="home-model-description">{model.description}</p>
          <div className="home-model-actions">
            <Link className="home-model-primary" href={`/learn/anatomy?model=${encodeURIComponent(model.id)}`}>
              Explore in 3D <span aria-hidden="true">↗</span>
            </Link>
            <Link className="home-model-library" href="/learn/anatomy">Browse the full library</Link>
          </div>
        </div>
        <div className="home-model-art">
          <Image src={model.image} alt={model.alt} fill sizes="(max-width: 760px) 90vw, 55vw" unoptimized />
        </div>
      </div>
    </section>
  );
}
