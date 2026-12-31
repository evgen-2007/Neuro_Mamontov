export interface Disease {
  id: string;
  url: string;
  title: string;
  code: string;
  category: string;
  sectionUrl: string;
  text: string;
  rawText: string;
}
export type DiseasePredicate = (value: unknown) => value is Disease;
