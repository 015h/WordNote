import type { Book, Chapter } from '../types/word';
import { getAuthorizationHeader } from './auth';

const API = `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8787'}/api`;

async function readError(response: Response, fallback: string): Promise<Error> {
  const message = await response.text();
  return new Error(message || fallback);
}

export async function getBooks(): Promise<Book[]> {
  const r = await fetch(`${API}/books`);
  if (!r.ok) throw new Error('단어장을 불러오지 못했습니다.');
  return r.json();
}

export async function createBook(title: string): Promise<Book> {
  const r = await fetch(`${API}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify({ title }),
  });
  if (!r.ok) throw await readError(r, '단어장 생성에 실패했습니다.');
  return r.json();
}

export async function updateBook(id: number, title: string): Promise<Book> {
  const r = await fetch(`${API}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify({ title }),
  });
  if (!r.ok) throw await readError(r, '단어장 수정에 실패했습니다.');
  return r.json();
}

export async function deleteBook(id: number): Promise<void> {
  const r = await fetch(`${API}/books/${id}`, {
    method: 'DELETE',
    headers: getAuthorizationHeader(),
  });
  if (!r.ok) throw await readError(r, '단어장 삭제에 실패했습니다.');
}

export async function getChapters(bookId: number): Promise<Chapter[]> {
  const r = await fetch(`${API}/books/${bookId}/chapters`);
  if (!r.ok) throw new Error('챕터를 불러오지 못했습니다.');
  return r.json();
}

export async function createChapter(bookId: number, title: string): Promise<Chapter> {
  const r = await fetch(`${API}/books/${bookId}/chapters`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify({ title }),
  });
  if (!r.ok) throw await readError(r, '챕터 생성에 실패했습니다.');
  return r.json();
}

export async function updateChapter(id: number, title: string): Promise<Chapter> {
  const r = await fetch(`${API}/chapters/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify({ title }),
  });
  if (!r.ok) throw await readError(r, '챕터 수정에 실패했습니다.');
  return r.json();
}

export async function deleteChapter(id: number): Promise<void> {
  const r = await fetch(`${API}/chapters/${id}`, {
    method: 'DELETE',
    headers: getAuthorizationHeader(),
  });
  if (!r.ok) throw await readError(r, '챕터 삭제에 실패했습니다.');
}