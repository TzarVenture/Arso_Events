// Home hero: ARSO's own photos only.
import type { ImageMetadata } from "astro";
import { photos } from "@/data/photos";

// Each slide: landscape for tablet/desktop, portrait for phones.
export const heroSlides: { desktop: ImageMetadata; mobile: ImageMetadata; alt: string }[] = [
  { desktop: photos.whiteGoldAisle, mobile: photos.whiteGoldSide, alt: "White and gold reception stage with fairy lights" },
  { desktop: photos.entranceGate, mobile: photos.entranceTunnel, alt: "Grand wedding entrance covered in red flowers" },
  { desktop: photos.reception, mobile: photos.banquetStage, alt: "Reception stage with draped curtains and floral arches" },
];
