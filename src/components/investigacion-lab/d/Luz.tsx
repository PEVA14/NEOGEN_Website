"use client";

import { useEffect } from "react";

import { ponLuz } from "./Marco";

/** Turns the header from light on dark to dark on white when the page reaches `#lectura`. */
export function Luz() {
  useEffect(() => {
    const mide = () => ponLuz((document.getElementById("lectura")?.getBoundingClientRect().top ?? 0) < 56 ? "papel" : "noche");
    mide(); window.addEventListener("scroll", mide, { passive: true }); window.addEventListener("resize", mide);
    return () => { window.removeEventListener("scroll", mide); window.removeEventListener("resize", mide); };
  }, []);
  return null;
}
