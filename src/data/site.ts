// Single source for business details. Items marked TODO wait for client data.

export const site = {
  name: "ARSO Events",
  legalName: "ARSO EVENTS",
  tagline: "Turning Dreams into Reality",
  subline: "Because life should be celebrated!",
  pillars: ["We Style.", "We Design.", "We Create."],
  description:
    "ARSO Events is a Navi Mumbai based event management firm. Weddings, corporate events and every celebration in between, designed around your taste and style.",
  url: "https://www.arsoevents.com",
};

export const contact = {
  phones: [
    { label: "+91 93217 64749", tel: "+919321764749" },
    { label: "+91 93728 01477", tel: "+919372801477" },
  ],
  whatsapp: "919321764749",
  whatsappText: "Hello ARSO Events, I would like to plan an event.",
  // Shown on the site in this order; the first one is also the default inbox for enquiries.
  // Add "info@arsoevents.com" at the top once that mailbox exists and receives mail.
  // Client wrote "@gmai.com"; corrected to gmail.com. Confirm the spelling with the client.
  emails: ["arjunsureshsoni08@gmail.com"],
  address: {
    locality: "Digha, Airoli",
    city: "Navi Mumbai",
    region: "Maharashtra",
    postalCode: "400708",
    country: "IN",
  },
};

const mapQuery = encodeURIComponent("Digha, Airoli, Navi Mumbai, Maharashtra 400708");
// TODO: replace with the client's exact Google Maps place link / pin when shared.
export const map = {
  embed: `https://www.google.com/maps?q=${mapQuery}&output=embed`,
  directions: `https://www.google.com/maps/dir/?api=1&destination=${mapQuery}`,
};

export const whatsappHref = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(contact.whatsappText)}`;

export const socials: { name: "instagram" | "facebook" | "x" | "linkedin"; label: string; href: string }[] = [
  // TODO: real URLs from client. Entries with an empty href are not rendered.
  { name: "instagram", label: "Instagram", href: "https://www.instagram.com/a.r.s.o.events/" },
  { name: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/arso-events-451bb6401/" },
  { name: "facebook", label: "Facebook", href: "" },
  { name: "x", label: "X (Twitter)", href: "" },
];

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about/" },
  { label: "Services", href: "/services/" },
  { label: "Gallery", href: "/gallery/" },
  { label: "Testimonials", href: "/testimonials/" },
  { label: "Contact", href: "/contact/" },
];

// Enquiry form options (shared by the form and the API validation).
export const eventTypes = [
  "Wedding",
  "Engagement",
  "Haldi",
  "Mehendi",
  "Sangeet",
  "Reception",
  "Corporate event",
  "Birthday",
  "Baby shower",
  "Anniversary",
  "Festive / cultural event",
  "Decor only",
  "Other",
] as const;

export const budgets = [
  "Under ₹2 lakh",
  "₹2 – 5 lakh",
  "₹5 – 10 lakh",
  "₹10 – 25 lakh",
  "Above ₹25 lakh",
  "Not sure yet",
] as const;

// Client's own three-step promise: "understand your vision, develop it and execute it flawlessly".
export const process = [
  { step: "01", title: "Understand", text: "We listen first: your story, your taste, your guests and what this day means to you." },
  { step: "02", title: "Develop", text: "We turn your vision into a design and a plan, and guide you through every decision along the way." },
  { step: "03", title: "Execute", text: "Our team brings it to life and runs the day, so you and your family can simply celebrate." },
];

// What ARSO coordinates on an event, in four groups. TODO: client to confirm this list.
export const capabilityGroups = [
  {
    key: "look",
    title: "The look",
    icon: "drape",
    items: [
      { label: "Venue styling and decor", icon: "paint-brush" },
      { label: "Florals and stage design", icon: "rose" },
      { label: "Invitations and hampers", icon: "envelope-open" },
    ],
  },
  {
    key: "atmosphere",
    title: "The atmosphere",
    icon: "diya",
    items: [
      { label: "Lighting and sound", icon: "lamp-pendant" },
      { label: "Entertainment and artists", icon: "microphone-stage" },
      { label: "Couple entries", icon: "rings" },
    ],
  },
  {
    key: "guests",
    title: "Your guests",
    icon: "toran",
    items: [
      { label: "Guest hospitality", icon: "hand-heart" },
      { label: "Catering coordination", icon: "fork-knife" },
      { label: "Logistics and transport", icon: "car-profile" },
    ],
  },
  {
    key: "day",
    title: "The day itself",
    icon: "mandap-plan",
    items: [
      { label: "Event-day management", icon: "clipboard-text" },
      { label: "Vendor management", icon: "handshake" },
      { label: "Photography and video", icon: "camera" },
    ],
  },
] as const;
