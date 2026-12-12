import type { Book, Chapter } from '../types/word';
import { getAuthorizationHeader } from './auth';

const API = 'http://localhost:8080/api';

export async function getBooks(): Promise<Book[]> {
  const r = await fetch(`${API}/books`);
  if (!r.ok) throw new Error('단어장을 불러오지 못했습니다.');
  return r.json();
}
export async function createBook(title: string): Promise<Book> {
  const r = await fetch(`${API}/books`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() }, body: JSON.stringify({ title }) });
  if (!r.ok) throw new Error('단어장 생성에 실패했습니다.');
  return r.json();
}
export async function getChapters(bookId: number): Promise<Chapter[]> {
  const r = await fetch(`${API}/books/${bookId}/chapters`);
  if (!r.ok) throw new Error('챕터를 불러오지 못했습니다.');
  return r.json();
}
export async function createChapter(bookId: number, title: string): Promise<Chapter> {
  const r = await fetch(`${API}/books/${bookId}/chapters`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() }, body: JSON.stringify({ title }) });
  if (!r.ok) throw new Error('챕터 생성에 실패했습니다.');
  return r.json();
}