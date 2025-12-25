export const barbells = [
  {
    id: "standard-45",
    name: "Standard Barbell",
    weight: { lbs: 45, kgs: 20 },
  },
  {
    id: "35",
    name: "Standard Bar",
    weight: { lbs: 35, kgs: 15 },
  },
  {
    id: "training-25",
    name: "Training Bar",
    weight: { lbs: 25, kgs: 10 },
  },
];

export type BarbellId = (typeof barbells)[number]["id"];

export const getBarbellWeight = (
  barbellId: string,
  unit: "lbs" | "kgs",
): number => {
  const barbell = barbells.find((b) => b.id === barbellId);
  if (!barbell) {
    // Fallback to standard barbell for the given unit
    return unit === "lbs" ? 45 : 20;
  }
  return barbell.weight[unit];
};
