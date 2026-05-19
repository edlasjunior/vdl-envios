"use client";

import { useEffect } from "react";
import { seedIfNeeded } from "@/lib/seed";

export default function SeedProvider() {
  useEffect(() => {
    seedIfNeeded();
  }, []);

  return null;
}
