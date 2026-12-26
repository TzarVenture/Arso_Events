import { defineCollection, z } from "astro:content";
import { glob, file } from "astro/loaders";

// Image fields accept a local file (client photo) or a remote URL (temporary placeholder).
const imageField = (image: () => z.ZodTypeAny) => z.union([image(), z.string().url()]);

const services = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/services" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      category: z.enum(["wedding", "corporate", "celebration"]),
      cover: imageField(image),
      // Wide photo for the page banner, when the cover is a portrait that crops badly.
      banner: imageField(image).optional(),
      coverAlt: z.string(),
      includes: z.array(z.string()),
      order: z.number(),
      featured: z.boolean().default(false),
      // Albums that really show this kind of event. Left out when ARSO has no photos of it yet.
      albums: z.array(z.string()).default([]),
    }),
});

// One album per function or kind of event. Real ARSO photos only.
const albums = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/albums" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      event: z.enum(["Wedding", "Haldi", "Mehendi", "Sangeet", "Reception", "Decor", "Couples", "Festivals"]),
      order: z.number(),
      venue: z.string().optional(),
      cover: imageField(image),
      // Wide photo for the page banner, when the cover is a portrait that crops badly.
      banner: imageField(image).optional(),
      photos: z.array(z.object({ src: imageField(image), alt: z.string() })),
    }),
});

const testimonials = defineCollection({
  loader: file("./src/content/testimonials.json"),
  schema: z.object({
    name: z.string(),
    eventType: z.string(),
    quote: z.string(),
    // Real client reviews only (sources: Images/feedback). Quotes kept as written; typos and emoji removed.
    rating: z.number().min(1).max(5).optional(),
    date: z.coerce.date().optional(),
    source: z.string().optional(), // e.g. "Google review"
    featured: z.boolean().default(false), // shown on the home page
  }),
});

export const collections = { services, albums, testimonials };
