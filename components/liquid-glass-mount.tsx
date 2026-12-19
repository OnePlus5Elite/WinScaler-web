"use client";

import { useEffect } from "react";
import { liquidGlass } from "./liquid-glass";

export function LiquidGlassMount() {
  useEffect(() => {
    const wall = document.getElementById("wall");
    if (!wall) return;
    liquidGlass(wall, ".glass");
  }, []);

  return null;
}
