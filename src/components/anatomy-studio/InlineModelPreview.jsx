"use client";

import { Component, lazy, Suspense, useEffect, useRef, useState } from "react";
import "./inline-model-preview.css";

const InlineModelViewport = lazy(() => import("./InlineModelViewport"));

class ModelPreviewBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return <>{this.props.poster}<p role="status" className="inline-studio-view-status">3D preview unavailable.</p></>;
  }
}

export default function InlineModelPreview({ asset, poster, className, exploration, guidedView, enableZoom = false, featuredMotion = false }) {
  const preview = useRef(null);
  const [inRange, setInRange] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver !== "function") {
      setInRange(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setInRange(true);
      observer.disconnect();
    }, { rootMargin: "400px 0px" });
    observer.observe(preview.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className} ref={preview}>
      {inRange ? (
        <ModelPreviewBoundary poster={poster}>
          <Suspense fallback={poster}>
            <InlineModelViewport featuredMotion={featuredMotion} asset={asset} poster={poster} exploration={exploration} guidedView={guidedView} enableZoom={enableZoom} />
          </Suspense>
        </ModelPreviewBoundary>
      ) : poster}
    </div>
  );
}
