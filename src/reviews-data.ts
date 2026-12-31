import type { Review } from "./types/review.js";

export const REVIEWS_DATA: Review[] = [
  { id: "r-01", diseaseId: "ischemic-stroke", author: "Олена К.", role: "Лікарка-неврологиня", rating: 5, text: "Матеріал структурований і зручний для швидкого повторення класифікації.", createdAt: "2026-10-02" },
  { id: "r-02", diseaseId: "ischemic-stroke", author: "Андрій М.", role: "Інтерн", rating: 4, text: "Корисний короткий опис і перелік основних діагностичних підходів.", createdAt: "2026-10-08" },
  { id: "r-03", diseaseId: "alzheimers-disease", author: "Марія С.", role: "Лікарка загальної практики", rating: 5, text: "Зручно, що ключові прояви зібрані в одному місці.", createdAt: "2026-10-11" },
  { id: "r-04", diseaseId: "alzheimers-disease", author: "Ігор П.", role: "Студент-медик", rating: 4, text: "Допомагає зорієнтуватися в основних поняттях теми.", createdAt: "2026-10-15" },
  { id: "r-05", diseaseId: "multiple-sclerosis", author: "Наталія В.", role: "Лікарка-неврологиня", rating: 5, text: "Стисло та зрозуміло подано загальну характеристику захворювання.", createdAt: "2026-10-19" },
  { id: "r-06", diseaseId: "multiple-sclerosis", author: "Дмитро Р.", role: "Студент-медик", rating: 5, text: "Зручна довідкова сторінка для навчання.", createdAt: "2026-10-22" }
];
