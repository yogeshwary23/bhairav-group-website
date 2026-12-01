/**
 * Bhairav Group site photographs (supplied by the company), served from
 * /public/projects/<category>/<file>. Titles describe only what each photo
 * shows. No names, locations, clients, dates or budgets are given, because
 * none were supplied. `inProgress` marks photos that visibly show work
 * under way; the others make no claim about completion.
 */

export const projectCategories = [
  { id: "residential-construction", label: "Residential Construction" },
  { id: "road-construction", label: "Road Construction" },
  { id: "water-tank-civil-works", label: "Water Tank & Civil Works" },
  { id: "community-structures", label: "Community Structures" },
  { id: "drainage-and-culvert-works", label: "Drainage & Culvert Works" },
  { id: "building-construction", label: "Building Construction" },
  { id: "rcc-concrete-work", label: "RCC / Concrete Work" },
  { id: "security-cabin-work", label: "Security Cabin Work" },
  { id: "underground-pipeline-work", label: "Underground Pipeline Work" },
] as const;

export type CategoryId = (typeof projectCategories)[number]["id"];

export type ProjectPhoto = {
  /** File number within the category folder, as supplied. */
  n: string;
  category: CategoryId;
  title: string;
  width: number;
  height: number;
  inProgress?: boolean;
  /** CSS object-position for the square card crop, when the centre would cut detail. */
  focus?: string;
};

const P = (W: number, H: number) => ({ width: W, height: H });
const portrait = P(960, 1280);
const landscape = P(1280, 960);
const tall = P(1500, 2000);

export const projectPhotos: ProjectPhoto[] = [
  // Residential construction
  { n: "01", category: "residential-construction", title: "Single-storey house with yellow facade accents", ...portrait, focus: "50% 68%" },
  { n: "02", category: "residential-construction", title: "Single-storey house: front entrance and steps", ...portrait, focus: "50% 66%" },
  { n: "03", category: "residential-construction", title: "Single-storey house: front elevation", ...portrait, focus: "50% 62%" },
  { n: "04", category: "residential-construction", title: "Three-storey residential building with balconies", ...P(875, 1214), focus: "50% 40%" },
  { n: "17", category: "residential-construction", title: "Two-storey house with rooftop pergola and compound wall", ...portrait, focus: "50% 45%" },
  { n: "27", category: "residential-construction", title: "Two-storey house: gated entrance and compound wall", ...tall, focus: "50% 50%" },
  { n: "28", category: "residential-construction", title: "Two-storey house: front gate view", ...tall, focus: "50% 55%" },
  { n: "29", category: "residential-construction", title: "Two-storey house: side view with compound wall", ...tall, focus: "50% 55%" },
  { n: "30", category: "residential-construction", title: "Single-storey house with front portico", ...landscape },
  { n: "31", category: "residential-construction", title: "Single-storey house with portico: side view", ...landscape },
  { n: "32", category: "residential-construction", title: "House with portico in white finish", ...landscape },
  { n: "33", category: "residential-construction", title: "House in white finish: side elevation", ...landscape },
  { n: "34", category: "residential-construction", title: "Two-storey house with brown facade panels", ...portrait, focus: "50% 55%" },
  { n: "39", category: "residential-construction", title: "Two-storey house with portico and balcony", ...landscape },
  { n: "40", category: "residential-construction", title: "Multi-storey building with ground-floor frontage", ...landscape },
  { n: "41", category: "residential-construction", title: "Two-storey building with ground-floor shutters", ...landscape },
  { n: "50", category: "residential-construction", title: "Single-storey house with yellow facade accents: front gate and compound wall", ...P(2000, 1500) },

  // Road construction
  { n: "05", category: "road-construction", title: "Cement concrete road with brushed surface", ...portrait, focus: "50% 60%" },
  { n: "07", category: "road-construction", title: "Aggregate layer spread on a rural road", ...portrait, inProgress: true, focus: "50% 65%" },
  { n: "08", category: "road-construction", title: "Roller compacting the road base", ...portrait, inProgress: true, focus: "50% 62%" },
  { n: "09", category: "road-construction", title: "Aggregate laid at a road junction, roller on site", ...portrait, inProgress: true, focus: "50% 58%" },
  { n: "10", category: "road-construction", title: "Workers spreading coated aggregate", ...portrait, inProgress: true, focus: "50% 60%" },
  { n: "11", category: "road-construction", title: "Bitumen applied over the aggregate layer", ...portrait, inProgress: true, focus: "50% 55%" },
  { n: "18", category: "road-construction", title: "Paver laying asphalt beside farmland", ...tall, inProgress: true, focus: "50% 55%" },
  { n: "19", category: "road-construction", title: "Roller compacting fresh asphalt", ...tall, inProgress: true, focus: "50% 50%" },
  { n: "20", category: "road-construction", title: "Bitumen spraying on the road surface", ...tall, inProgress: true, focus: "50% 55%" },
  { n: "21", category: "road-construction", title: "Concrete placed and levelled for a road", ...tall, inProgress: true, focus: "50% 62%" },
  { n: "22", category: "road-construction", title: "Transit mixer on site before concreting", ...tall, inProgress: true, focus: "50% 45%" },
  { n: "23", category: "road-construction", title: "Freshly laid concrete road", ...tall, inProgress: true, focus: "50% 62%" },
  { n: "24", category: "road-construction", title: "Concrete road panels during curing", ...tall, inProgress: true, focus: "50% 62%" },
  { n: "25", category: "road-construction", title: "Concrete road cured under wet hessian", ...tall, inProgress: true, focus: "50% 62%" },
  { n: "26", category: "road-construction", title: "Concrete road with brushed texture", ...tall, focus: "50% 62%" },

  // Water tank & civil works
  { n: "06", category: "water-tank-civil-works", title: "Reinforcement for a circular tank", ...landscape, inProgress: true },
  { n: "12", category: "water-tank-civil-works", title: "Circular water tank walls under construction", ...portrait, inProgress: true, focus: "50% 62%" },
  { n: "13", category: "water-tank-civil-works", title: "Circular water tank with outlet taps fitted", ...portrait, inProgress: true, focus: "50% 55%" },
  { n: "14", category: "water-tank-civil-works", title: "Circular water tank, painted", ...portrait, focus: "50% 62%" },
  { n: "48", category: "water-tank-civil-works", title: "Water tank on a steel stand over a concrete base", ...P(1201, 1600), focus: "50% 50%" },

  // Community structures
  { n: "15", category: "community-structures", title: "Open community shelter on a raised plinth", ...landscape },
  { n: "16", category: "community-structures", title: "Open community shelter with steps and signboard", ...landscape },
  { n: "42", category: "community-structures", title: "Open shelter with entrance grille and steps", ...landscape },
  { n: "43", category: "community-structures", title: "Open shelter with signboard: wider view", ...landscape },
  { n: "44", category: "community-structures", title: "Open shelter: front view", ...landscape },
  { n: "45", category: "community-structures", title: "Open community hall with grille railings", ...landscape },

  // Drainage & culvert works
  { n: "35", category: "drainage-and-culvert-works", title: "Precast concrete pipes laid for a culvert", ...landscape, inProgress: true },
  { n: "36", category: "drainage-and-culvert-works", title: "Culvert crossing with stone side walls", ...landscape, inProgress: true },
  { n: "37", category: "drainage-and-culvert-works", title: "Culvert approach with stone masonry walls", ...landscape, inProgress: true },
  { n: "38", category: "drainage-and-culvert-works", title: "Culvert deck being cured", ...landscape, inProgress: true },

  // Building construction
  { n: "49", category: "building-construction", title: "Two-storey building in white finish: corner view", ...tall, focus: "50% 45%" },

  // RCC / concrete work
  { n: "47", category: "rcc-concrete-work", title: "Raised concrete platform with steps beside a boundary wall", ...P(1600, 1201) },

  // Security cabin work
  { n: "46", category: "security-cabin-work", title: "Security cabin on a raised concrete plinth with steps", ...P(1201, 1600), focus: "50% 32%" },

  // Underground pipeline work
  { n: "51", category: "underground-pipeline-work", title: "Precast concrete pipes laid in an excavated trench", ...portrait, inProgress: true, focus: "50% 50%" },
  { n: "52", category: "underground-pipeline-work", title: "Precast manhole chamber with cover in an open trench", ...portrait, inProgress: true, focus: "50% 45%" },
];

export const categoryLabel = (id: CategoryId) => projectCategories.find((c) => c.id === id)!.label;
export const photoSrc = (p: ProjectPhoto) => `/projects/${p.category}/${p.category}-${p.n}.jpg`;
