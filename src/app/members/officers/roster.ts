import { officerEdition } from "../../../lib/cardEditions.ts";

export const floors = [
  ["B1", "Hall of Legends", "Officer archives"],
  ["G", "Reception", "Visitor directory"],
  ["02", "Alliances", "Negotiation room"],
  ["03", "Affiliations", "International office"],
  ["04", "Events", "Production studio"],
  ["05", "Human Resources", "Staff lounge"],
  ["06", "Documentation", "Records & servers"],
  ["07", "Logistics", "Distribution center"],
  ["08", "Promotions", "Design studio"],
  ["09", "Finance", "Treasury vault"],
  ["10", "Academics", "Research laboratory"],
  ["11", "Vice Presidents", "Conference suite"],
  ["12", "Executive VPs", "Boardroom"],
  ["PH", "President", "Executive penthouse"],
] as const;

export type Officer = { name: string; position: string };
export function rank({ position }: Officer) {
  return officerEdition(position);
}

const priority = ["President", "Executive Vice President", "Vice President", "Assistant Vice President", "Committee Officer", "Junior Officer", "Officer"];

export function floorFor(person: Officer) {
  const tier = priority.indexOf(rank(person));
  if (tier < 3) return floors.length - 1 - tier;
  const department = person.position.trim().split(/\s+for\s+/i).at(-1)?.toLowerCase();
  const key = department === "hr" ? "human resources" : department === "documentations" ? "documentation" : department;
  const floor = floors.findIndex(([, name]) => name.toLowerCase() === key);
  return floor >= 2 && floor <= 10 ? floor : 1;
}

export function order(a: Officer, b: Officer) {
  return priority.indexOf(rank(a)) - priority.indexOf(rank(b)) || a.name.localeCompare(b.name);
}
