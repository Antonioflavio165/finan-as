export enum Category {
  FOOD = 'Alimentação',
  TRANSPORT = 'Transporte',
  HOUSING = 'Moradia',
  LEISURE = 'Lazer',
  SHOPPING = 'Compras',
  HEALTH = 'Saúde',
  OTHER = 'Outros'
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: Category;
  date: string; // ISO string YYYY-MM-DD
}

export interface ExpenseDraft {
  description: string;
  amount: number;
  category: Category;
  date: string;
}

export interface AiAnalysisResult {
  summary: string;
  tips: string[];
}
