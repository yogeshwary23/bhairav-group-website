
/**
 * Site-wide copy and data. Values in [square brackets] are placeholders
 * waiting for real client details — they render visibly (and greyed) so
 * nothing fake ships. Service, project and approach copy is proposed copy
 * for Bhairav Group to confirm.
 */
export const site = {
  name: "bhairav group",
  tagline: "constructions you asked for",
  descriptor: "luxury architecture · civil construction · maharashtra",
  region: "maharashtra, india",
  year: 2026,
  logo: {
    src: "/brand/bhairav-group-logo.png",
    width: 579,
    height: 377,
    alt: "bhairav group — constructions you asked for",
  },
  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/expertise" },
    { label: "Projects", href: "/projects" },
    { label: "Contact", href: "/contact" },
  ],
  cta: { label: "Start Your Project", href: "/contact" },
  /** Official company details, as supplied by Bhairav Group. */
  contact: {
    company: "Bhairav Group",
    owner: "Rushikesh Vasantrao Bhapkar",
    qualification: "BE – Civil",
    qualificationShort: "BE-Civil",
    registration: "Government Registered Civil Works Contractor",
    registrationShort: "Govt Registered Civil Works Contractor",
    services: "All Types of Civil Works",
    email: "contact@bhairavgroup.com",
    /** Official contact number (India); `tel:` links use it as given. */
    phone: "9096920078",
    address: ["House No. 283/1, Loni Bhapkar,", "Baramati, Pune – 413110,", "Maharashtra, India."],
    addressShort: "House No 283/1, Loni Bhapkar, Baramati, Pune - 413110",
    gstin: "27CCWPB3274M1ZZ",
    pan: "CCWPB3274M",
    /** Google Maps search for the office village. */
    mapQuery: "Loni Bhapkar, Baramati, Pune, Maharashtra 413110",
    /** Official WhatsApp number in international format, e.g. "919876543210". The CTA renders only when set. */
    whatsapp: null as string | null,
  },
  /** Official social profiles, shown in the footer. */
  social: [{ label: "Instagram", href: "https://www.instagram.com/bhairav_group_official/" }] as { label: string; href: string }[],
  /** Server route that emails inquiries (see app/api/enquiry/route.ts for the required configuration). */
  enquiryEndpoint: "/api/enquiry",
} as const;

/**
 * The five-stage construction journey (home + /process), scroll-driven in 3D.
 * One model, one building: `at` is the build progress (0–1) at which the
 * model shows that stage complete; the camera move for the stage is keyed to
 * it, and `highlight` names the component tinted while the stage is current.
 */
export const buildStages = [
  {
    n: "01",
    title: "Site & survey",
    detail: "The empty plot is surveyed and levelled, its boundary pegged out, and the foundation layout marked in lime before anything is dug.",
    highlight: "plot boundary & survey layout",
    at: 0.095,
  },
  {
    n: "02",
    title: "Foundation & plinth",
    detail: "Footing pits are excavated, reinforcement is tied and concrete footings are cast — then a raised plinth keeps the house dry through the monsoon.",
    highlight: "excavation, reinforcement & footings",
    at: 0.255,
  },
  {
    n: "03",
    title: "RCC framework",
    detail: "Columns rise, beams tie them together and slabs are cast floor by floor, each properly cured before the next level begins.",
    highlight: "columns, beams & slabs",
    at: 0.515,
  },
  {
    n: "04",
    title: "Brickwork & structure",
    detail: "Masonry walls fill the frame, with door and window openings placed for daylight and cross-ventilation — it starts to look like a home.",
    highlight: "brick walls & openings",
    at: 0.719,
  },
  {
    n: "05",
    title: "Finishes & handover",
    detail: "Plaster and stone, glazing, doors and balcony railings; the exterior lights come on, the driveway, parking and garden go in — and the keys are handed over.",
    highlight: "finishes, lighting & landscaping",
    at: 1,
  },
] as const;

/** Proposed service categories — to be confirmed by Bhairav Group. Photos are illustrative stock images. */
export const expertise = [
  {
    n: "01",
    slug: "residential",
    title: "Residential construction",
    summary: "Independent homes, villas and bungalows built around the way your family lives.",
    scope: ["Independent houses and villas", "Bungalows and row houses", "G + 1 and G + 2 residences", "Extensions and additional floors"],
  },
  {
    n: "02",
    slug: "commercial",
    title: "Commercial construction",
    summary: "Practical, durable spaces for business — planned for footfall, services and future change.",
    scope: ["Shops and showrooms", "Offices and studios", "Mixed-use buildings", "Warehousing and utility structures"],
  },
  {
    n: "03",
    slug: "civil",
    title: "Civil engineering",
    summary: "The groundwork and infrastructure every building depends on — executed with engineering discipline.",
    scope: ["Site development and earthwork", "Roads, drainage and retaining walls", "Compound walls and gates", "Water tanks and services"],
  },
  {
    n: "04",
    slug: "structural",
    title: "Structural construction",
    summary: "Safe, efficient RCC structures — from new frames to strengthening what already stands.",
    scope: ["Structural design coordination", "RCC foundations, columns, beams and slabs", "Load-bearing additions", "Repairs and strengthening"],
  },
  {
    n: "05",
    slug: "planning",
    title: "Architectural planning",
    summary: "Plans, elevations and 3D views that settle every decision before construction begins.",
    scope: ["Space planning and layouts", "Elevation design and 3D views", "Sanction and working drawings", "Interior and landscape coordination"],
  },
  {
    n: "06",
    slug: "finishing",
    title: "Interior & exterior finishing",
    summary: "The surfaces you live with every day — detailed with care inside and out, and inspected on site.",
    scope: ["Plaster, paint and false ceilings", "Flooring, stone and tiling", "Doors, windows and glazing", "Facade cladding and exterior lighting"],
  },
] as const satisfies readonly { n: string; slug: string; title: string; summary: string; scope: readonly string[] }[];

/** How we work — proposed principles, to be confirmed by Bhairav Group. */
export const principles = [
  {
    title: "Built to your brief",
    detail: "Our name for it is the tagline: constructions you asked for. Every plan starts from how you want to live, not from a stock drawing.",
  },
  {
    title: "One team, survey to keys",
    detail: "Planning, structure and finishes are coordinated by one team, so decisions don't get lost between contractors.",
  },
  {
    title: "Clear stages, clear updates",
    detail: "Work moves through defined stages with inspections at each, so you always know what is done and what comes next.",
  },
  {
    title: "Detailed for Maharashtra",
    detail: "Raised plinths, proper waterproofing, deep overhangs and cross-ventilation — details that answer our monsoons and summers.",
  },
] as const;

export const values = [
  { title: "listening", detail: "Understanding the brief fully before a single line is drawn." },
  { title: "integrity", detail: "Honest estimates, honest materials and honest conversations on site." },
  { title: "craft", detail: "Care in the details — the joint, the level, the finish — that make a building last." },
  { title: "accountability", detail: "Ownership of every stage, from the survey line to the final key." },
] as const;

/** Inquiry form options live with the shared validation. */
export { budgetRanges, projectTypes } from "@/lib/enquiry";
