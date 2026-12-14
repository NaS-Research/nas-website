"use client";

import {useEffect, useState} from "react";
import {STORAGE_KEY, readModuleProgress, moduleProgressSummary} from "./progress.mjs";

export default function useRespiratoryProgress() {
  const [row, setRow] = useState(null);

  useEffect(() => {
    function read() {
      try { setRow(moduleProgressSummary(readModuleProgress(localStorage.getItem(STORAGE_KEY)))); }
      catch { setRow(null); }
    }
    read();
    window.addEventListener("storage", read);
    window.addEventListener("pageshow", read);
    return () => {
      window.removeEventListener("storage", read);
      window.removeEventListener("pageshow", read);
    };
  }, []);

  return row;
}
