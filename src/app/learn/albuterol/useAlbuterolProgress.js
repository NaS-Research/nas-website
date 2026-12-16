"use client";

import {useEffect, useState} from "react";
import {STORAGE_KEY} from "./catalog.mjs";
import {readProgress} from "./progress.mjs";

export default function useAlbuterolProgress() {
  const [progress, setProgress] = useState(null);

  useEffect(() => {
    function read(event) {
      if (event?.type === "storage" && event.key !== null && event.key !== STORAGE_KEY) return;
      try { setProgress(readProgress(localStorage.getItem(STORAGE_KEY))); }
      catch { setProgress(null); }
    }

    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);

  return progress;
}
