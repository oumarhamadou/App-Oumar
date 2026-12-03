import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// Swiss grotesk pairing modelled on the reference edit:
// - Inter: light lead-in words and heavy lowercase hero words
// - Archivo (variable width 62–125): condensed and extended uppercase hero words
loadFont({
  family: "Inter",
  url: staticFile("fonts/Inter-Variable.woff2"),
  weight: "100 900",
});
loadFont({
  family: "Inter",
  url: staticFile("fonts/Inter-Variable-Italic.woff2"),
  weight: "100 900",
  style: "italic",
});
loadFont({
  family: "Archivo",
  url: staticFile("fonts/Archivo-Variable.woff2"),
  weight: "100 900",
  stretch: "62% 125%",
});

export const INTER = "Inter, sans-serif";
export const ARCHIVO = "Archivo, sans-serif";
