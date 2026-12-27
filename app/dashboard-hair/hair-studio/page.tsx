import type { Metadata } from "next";
import { HairStudio } from "@/components/hair-studio/hair-studio";

export const metadata: Metadata = {
  title: "AI Virtual Hair Try-On | Neo Saloon",
  description: "Preview a new hairstyle with Neo Saloon's virtual hair studio.",
};

export default function HairStudioPage() {
  return <HairStudio />;
}
