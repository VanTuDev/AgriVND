export type CoffeePricePoint = {
  date: string;
  priceVnd: number;
  source: string;
};

export const coffeePriceDataset: CoffeePricePoint[] = [
  { date: "2026-07-24", priceVnd: 128500, source: "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)" },
  { date: "2026-07-23", priceVnd: 125000, source: "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)" },
  { date: "2026-07-22", priceVnd: 121800, source: "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)" },
  { date: "2026-07-21", priceVnd: 118900, source: "Combined Coffee Dataset (Kaggle: sahilranmbail/combined-coffee-dataset)" },
];
