export interface Disease {
  id: string;
  title: string;
  category: string;
  icdCode: string;
  summary: string;
  description: string;
  image: string;
  updatedAt: string;
  casesCount: number;
  dalysMillions: number;
  estimatedCostUah: number;
}

export type DiseasePredicate = (value: unknown) => value is Disease;
