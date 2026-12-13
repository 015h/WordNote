import { useEffect, useState } from 'react';
import type { Word, WordInput } from '../types/word';
import { getWords, addWord, updateWord, deleteWord, addWords } from '../api/wordApi';

export const useWords = (notify: (message: string) => void) => {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const reloadWords = async () => {
    try {
      setLoading(true);
      setError('');
      setWords(await getWords());
    } catch (err) {
      console.error(err);
      setError('단어 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void reloadWords(); }, []);

  const handleAddWord = async (word: WordInput, chapterId: number) => {
    if (!word.english.trim() || !word.korean.trim()) {
      notify('영어 단어와 한글 뜻을 입력해 주세요.');
      return false;
    }
    try {
      setSaving(true);
      const saved = await addWord({
        english: word.english.trim(), korean: word.korean.trim(),
        example: word.example.trim(),
      }, chapterId);
      setWords(prev => [...prev, saved]);
      return true;
    } catch (err) {
      console.error(err);
      notify('단어 저장 중 오류가 발생했습니다.');
      return false;
    } finally { setSaving(false); }
  };

  const handleUpdateWord = async (id: number, word: WordInput) => {
    if (!word.english.trim() || !word.korean.trim()) {
      notify('영어 단어와 한글 뜻을 입력해 주세요.');
      return false;
    }
    try {
      setSaving(true);
      const updated = await updateWord(id, {
        english: word.english.trim(), korean: word.korean.trim(),
        example: word.example.trim(),
      });
      setWords(prev => prev.map(item => item.id === id ? updated : item));
      return true;
    } catch (err) {
      console.error(err);
      notify('단어 수정 중 오류가 발생했습니다.');
      return false;
    } finally { setSaving(false); }
  };

  const handleDeleteWords = async (ids: number[]) => {
    if (!ids.length) { notify('삭제할 단어를 선택해 주세요.'); return false; }
    try {
      setDeleting(true);
      await Promise.all(ids.map(id => deleteWord(id)));
      setWords(prev => prev.filter(word => !ids.includes(word.id)));
      return true;
    } catch (err) {
      console.error(err);
      notify('단어 삭제 중 오류가 발생했습니다.');
      return false;
    } finally { setDeleting(false); }
  };

  const handleBulkSave = async (
    input: WordInput[],
    chapterId: number
  ): Promise<number | false> => {
    const valid = input.filter(word => word.english.trim() && word.korean.trim());
    if (!valid.length || valid.length !== input.length) {
      notify('영어 단어와 한글 뜻을 모두 입력해 주세요.');
      return false;
    }
    try {
      setSaving(true);
      const saved = await addWords(valid.map(word => ({
        english: word.english.trim(), korean: word.korean.trim(),
        example: word.example.trim(),
      })), chapterId);
      setWords(prev => [...prev, ...saved]);
      return saved.length;
    } catch (err) {
      console.error(err);
      notify('단어 일괄 저장 중 오류가 발생했습니다.');
      return false;
    } finally { setSaving(false); }
  };

  return {
    words, setWords, loading, error, saving, deleting,
    handleAddWord, handleUpdateWord, handleDeleteWords, handleBulkSave, reloadWords
  };
};