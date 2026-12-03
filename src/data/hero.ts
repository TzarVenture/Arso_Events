// Hero imagery: calm AI-generated mood images (Images/generated-images) alternate with ARSO's own photo.
// AI images are used ONLY in the hero and on service covers with no ARSO photos yet. Never in gallery albums.
import type { ImageMetadata } from "astro";
import mandapDusk from "@/assets/generated/hero-mandap-dusk.jpg";
import receptionStage from "@/assets/generated/hero-reception-stage.jpg";
import mandapAislePortrait from "@/assets/generated/hero-mandap-aisle-portrait.jpg";
import corporate from "@/assets/generated/service-corporate.jpg";
import { photos } from "@/data/photos";

// Each slide: landscape for tablet/desktop, portrait (or same photo, cropped) for phones.
export const heroSlides: { desktop: ImageMetadata; mobile: ImageMetadata; alt: string }[] = [
  { desktop: mandapDusk, mobile: mandapAislePortrait, alt: "Floral mandap at dusk with a candle-lit aisle" },
  { desktop: photos.whiteGoldAisle, mobile: photos.whiteGoldAisle, alt: "White and gold reception stage with fairy lights, styled by ARSO Events" },
  { desktop: receptionStage, mobile: receptionStage, alt: "Ivory and gold reception stage under chandeliers" },
  { desktop: corporate, mobile: corporate, alt: "Corporate gala dinner with a maroon stage and dressed round tables" },
];
