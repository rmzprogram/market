"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
/** لتجنب اختلاف المحتوى بين الخادم والمتصفح عند قراءة localStorage */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
