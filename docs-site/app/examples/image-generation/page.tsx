import type { Metadata } from "next";
import { ImageGeneration } from "./image-generation";

export const metadata: Metadata = {
  title: "Example AI image generation",
  description: "An image generation screen built with Neev: prompt, style, shape and count, with results that arrive as they are made.",
};

export default function ImageGenerationPage() {
  return <ImageGeneration />;
}
