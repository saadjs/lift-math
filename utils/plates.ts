export const plateWeights = {
  lbs: [45, 35, 25, 10, 5, 2.5],
  kgs: [25, 20, 15, 10, 5, 2.5, 1.25],
} as const;

export const platesByUnit = {
  LBS: plateWeights.lbs,
  KG: plateWeights.kgs,
} as const;

export type PlateUnit = keyof typeof plateWeights;
export type PlateUnitUpper = keyof typeof platesByUnit;

export const getPlateSize = (unit: PlateUnitUpper, plate: number) => {
  const sizes = {
    LBS: {
      45: { width: 38, height: 108 },
      35: { width: 34, height: 98 },
      25: { width: 30, height: 90 },
      10: { width: 26, height: 80 },
      5: { width: 22, height: 70 },
      2.5: { width: 20, height: 64 },
    },
    KG: {
      25: { width: 38, height: 108 },
      20: { width: 34, height: 98 },
      15: { width: 30, height: 90 },
      10: { width: 26, height: 80 },
      5: { width: 22, height: 70 },
      2.5: { width: 20, height: 64 },
      1.25: { width: 18, height: 58 },
    },
  };
  const table = unit === "LBS" ? sizes.LBS : sizes.KG;
  return table[plate as keyof typeof table] ?? { width: 22, height: 64 };
};

export const getPlateLabelSize = (unit: PlateUnitUpper, plate: number) => {
  const sizes = {
    LBS: { 45: 16, 35: 15, 25: 14, 10: 13, 5: 12, 2.5: 11 },
    KG: { 25: 16, 20: 15, 15: 14, 10: 13, 5: 12, 2.5: 11, 1.25: 10 },
  };
  const table = unit === "LBS" ? sizes.LBS : sizes.KG;
  const size = table[plate as keyof typeof table] ?? 12;
  return { fontSize: size };
};

export const getPlateColor = (unit: PlateUnitUpper, plate: number) => {
  const colors = {
    LBS: {
      45: "#0047AB", // Cobalt Blue
      35: "#F9A602", // Gold/Yellow
      25: "#008000", // Green
      10: "#696969", // Dim Gray
      5: "#800000", // Maroon
      2.5: "#000000", // Black
    },
    KG: {
      25: "#C8102E", // Red
      20: "#0047AB", // Blue
      15: "#F9A602", // Yellow
      10: "#008000", // Green
      5: "#F0F0F0", // White
      2.5: "#000000", // Black
      1.25: "#C0C0C0", // Silver
    },
  };
  const table = unit === "LBS" ? colors.LBS : colors.KG;
  return table[plate as keyof typeof table] ?? "#566374";
};

export const getPlateTextColor = (unit: PlateUnitUpper, plate: number) => {
  const isDarkText =
    unit === "LBS"
      ? plate === 35
      : plate === 15 || plate === 5 || plate === 1.25;

  return isDarkText ? "#000000" : "#FFFFFF";
};
