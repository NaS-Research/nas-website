"use client";

import {useEffect, useState} from "react";

export default function useLocalModuleProgress(storageKey, readProgress) {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    function read(event) {
      if (event?.type === "storage" && event.key !== null && event.key !== storageKey) return;
      try { setProgress(readProgress(localStorage.getItem(storageKey))); }
      catch { setProgress(null); }
    }

    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, [storageKey, readProgress]);

  return progress;
}
