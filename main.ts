// Pitch the 1 kg High-Protein Pizza — make.fun entry.
//
// The program builds the pitch from the recipe itself, so every number in
// the text (total protein, protein per slice) is computed from the
// ingredients below, never typed twice and never left to drift from the
// recipe it describes.
//
// The recipe: a 1 kg pizza whose protein comes from ordinary shop-bought
// ingredients — yoghurt dough, rotisserie chicken, reduced-fat mozzarella.
// Weights add to 1,020 g (a kilo, near enough once baked); protein adds to
// about 161 g, pitched as 160 g, or 20 g in each of 8 slices.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Ingredient {
  name: string;
  grams: number;
  /** grams of protein per 100 g of the ingredient, as labelled. */
  proteinPer100g: number;
}

const DOUGH: Ingredient[] = [
  { name: "self-raising flour", grams: 250, proteinPer100g: 10 },
  { name: "fat-free Greek yoghurt", grams: 250, proteinPer100g: 10 },
];

const SAUCE: Ingredient[] = [
  { name: "tomato passata", grams: 120, proteinPer100g: 1 },
];

const TOPPINGS: Ingredient[] = [
  { name: "shredded rotisserie chicken", grams: 200, proteinPer100g: 31 },
  { name: "reduced-fat mozzarella", grams: 200, proteinPer100g: 24 },
];

const ALL = [...DOUGH, ...TOPPINGS, ...SAUCE];
const SLICES = 8;

function totalGrams(ings: Ingredient[]): number {
  return ings.reduce((sum, i) => sum + i.grams, 0);
}

function totalProtein(ings: Ingredient[]): number {
  return ings.reduce((sum, i) => sum + (i.grams * i.proteinPer100g) / 100, 0);
}

function roundToTen(n: number): number {
  return Math.round(n / 10) * 10;
}

const protein = roundToTen(totalProtein(ALL));
const perSlice = Math.round(protein / SLICES);
const weight = totalGrams(ALL);

// The pitch itself, one line, built from the computed numbers so the text
// can never claim a protein count the recipe does not back up.
const pitch = [
  `One kilo of high-protein pizza, ${protein} grams of protein, zero compromise.`,
  `Knead a two-ingredient dough from 250 g self-raising flour and 250 g fat-free Greek yoghurt, spread 120 g tomato passata, pile on 200 g shredded rotisserie chicken and 200 g reduced-fat mozzarella, then bake 12 minutes at 220°C until the crust turns golden and the cheese bubbles and pulls in strings.`,
  `It eats like Friday-night takeaway and fuels like a gym meal — ${perSlice} g of protein in every slice — and the whole kilo still vanishes before the film ends.`,
  `One bowl, one tray, no special kit.`,
].join(" ");

// The gate: /output/entry.txt must be UTF-8 text of 1 to 600 characters,
// not only white space. Fail loudly here instead of shipping a bad file.
if (pitch.length < 1 || pitch.length > 600 || pitch.trim().length === 0) {
  throw new Error(`pitch is ${pitch.length} characters, outside the 1-600 gate`);
}

const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, "entry.txt");
writeFileSync(outFile, pitch, "utf8");

console.log(`recipe: ${weight} g total, ${protein} g protein, ${perSlice} g per slice`);
console.log(`wrote ${outFile} (${pitch.length} characters)`);
console.log(pitch);
