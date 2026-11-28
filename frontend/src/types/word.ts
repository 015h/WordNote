export interface Word {
  id: number;
  english: string;
  korean: string;
  example: string;
  createdAt?: string;
}

export interface WordInput {
  english: string;
  korean: string;
  example: string;
}

export interface ExcelWord {
  english: string;
  korean: string;
  example: string;
}
