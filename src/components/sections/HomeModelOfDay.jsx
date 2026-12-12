"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import InlineModelPreview from "@/components/anatomy-studio/InlineModelPreview";
import { getModelOfTheDay } from "@/lib/anatomy-studio/model-of-the-day.mjs";

function ModelCard({ model }) {
  const poster = <Image src={model.image} alt={model.alt} fill sizes="(max-width: 760px) 90vw, 55vw" unoptimized />;
  return (
    <section className="nas-shell home-model-of-day" aria-labelledby="home-model-title" data-model={model.id}>
      <div className="home-model-card">
        <div className="home-model-copy">
          <p className="nas-kicker">Model of the Day</p>
          <h2 id="home-model-title">{model.title}</h2>
          <p className="home-model-description">{model.description}</p>
          <div className="home-model-actions">
            <Link className="home-model-library" href={`/learn/anatomy?model=${encodeURIComponent(model.id)}`}>
              Open in Anatomy Studio <span aria-hidden="true">↗</span>
            </Link>
            <Link className="home-model-library" href="/learn/anatomy">Browse the full library</Link>
          </div>
        </div>
        <InlineModelPreview className="home-model-art" asset={model.asset} poster={poster} />
      </div>
    </section>
  );
}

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

  return model && <ModelCard key={model.id} model={model} />;
}
