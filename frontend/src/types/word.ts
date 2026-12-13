export interface Word {
  id: number;
  english: string;
  korean: string;
  example: string;
  chapterId?: number | null;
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

export interface Book {
  id: number;
  title: string;
  createdAt?: string;
}

export interface Chapter {
  id: number;
  bookId: number;
  title: string;
  order: number;
  createdAt?: string;
}