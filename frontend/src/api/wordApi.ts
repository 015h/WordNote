import type { Word, WordInput } from '../types/word';
import { getAuthorizationHeader } from './auth';

const API_URL = 'http://localhost:8080/api/words';

export const getWords = async (chapterId?: number | null): Promise<Word[]> => {
  const url = chapterId ? `${API_URL}?chapterId=${chapterId}` : API_URL;
  const response = await fetch(url);
  if (!response.ok) throw new Error('단어 목록을 불러오지 못했습니다.');
  return response.json();
};

export const addWord = async (word: WordInput, chapterId?: number | null): Promise<Word> => {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify({ ...word, chapterId }),
  });
  if (!response.ok) throw new Error('단어 등록에 실패했습니다.');
  return response.json();
};

export const updateWord = async (id: number, word: WordInput): Promise<Word> => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify(word),
  });
  if (!response.ok) throw new Error('단어 수정에 실패했습니다.');
  return response.json();
};

export const deleteWord = async (id: number): Promise<void> => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
  });
  if (!response.ok) throw new Error('단어 삭제에 실패했습니다.');
};

export const addWords = async (words: WordInput[], chapterId?: number | null): Promise<Word[]> => {
  const url = chapterId ? `${API_URL}/bulk?chapterId=${chapterId}` : `${API_URL}/bulk`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...getAuthorizationHeader() },
    body: JSON.stringify(words),
  });
  if (!response.ok) throw new Error('여러 단어 등록에 실패했습니다.');
  return response.json();
};