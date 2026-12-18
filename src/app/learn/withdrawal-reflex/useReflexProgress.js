"use client";

import useLocalModuleProgress from "@/components/learn/useLocalModuleProgress";
import { STORAGE_KEY, readProgress } from "./catalog.mjs";
export default function useReflexProgress() {
  return useLocalModuleProgress(STORAGE_KEY, readProgress);
}
