"use client";

import useLocalModuleProgress from "@/components/learn/useLocalModuleProgress";
import {STORAGE_KEY} from "./catalog.mjs";
import {readProgress} from "./progress.mjs";

export default function useAlbuterolProgress() {
  return useLocalModuleProgress(STORAGE_KEY, readProgress);
}
