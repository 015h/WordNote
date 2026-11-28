import { useEffect, useState } from 'react';
import type { Word, WordInput } from '../types/word';
import {
  getWords,
  addWord,
  updateWord,
  deleteWord,
  addWords,
} from '../api/wordApi';

export const useWords = () => {
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadWords = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getWords();
        setWords(data);
      } catch (err) {
        console.error(err);
        setError('단어 목록을 불러오지 못했습니다.');
      } finally {
        setLoading(false);
      }
    };

    loadWords();
  }, []);

  // 단어 한 개 등록
  const handleAddWord = async (word: WordInput) => {
    if (!word.english.trim() || !word.korean.trim()) {
      alert('영어 단어와 한글 뜻을 입력해 주세요.');
      return;
    }

    try {
      setSaving(true);

      const savedWord = await addWord({
        english: word.english.trim(),
        korean: word.korean.trim(),
        example: word.example.trim(),
      });

      setWords((prev) => [...prev, savedWord]);
      return true;
    } catch (err) {
      console.error(err);
      alert('단어 저장 중 오류가 발생했습니다.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // 단어 수정
  const handleUpdateWord = async (
    id: number,
    word: WordInput
  ) => {
    if (!word.english.trim() || !word.korean.trim()) {
      alert('영어 단어와 한글 뜻을 입력해 주세요.');
      return false;
    }

    try {
      setSaving(true);

      const updatedWord = await updateWord(id, {
        english: word.english.trim(),
        korean: word.korean.trim(),
        example: word.example.trim(),
      });

      setWords((prev) =>
        prev.map((item) => item.id === id ? updatedWord : item)
      );

      return true;
    } catch (err) {
      console.error(err);
      alert('단어 수정 중 오류가 발생했습니다.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  // 선택한 단어 삭제
  const handleDeleteWords = async (ids: number[]) => {
    if (ids.length === 0) {
      alert('삭제할 단어를 선택해 주세요.');
      return false;
    }

    try {
      setDeleting(true);

      await Promise.all(ids.map((id) => deleteWord(id)));

      setWords((prev) =>
        prev.filter((word) => !ids.includes(word.id))
      );

      return true;
    } catch (err) {
      console.error(err);
      alert('단어 삭제 중 오류가 발생했습니다.');
      return false;
    } finally {
      setDeleting(false);
    }
  };

  // 여러 단어 일괄 저장
  const handleBulkSave = async (inputWords: WordInput[]) => {
    const validWords = inputWords.filter(
      (word) => word.english.trim() && word.korean.trim()
    );

    if (validWords.length === 0 || validWords.length !== inputWords.length) {
      alert('영어 단어와 한글 뜻을 모두 입력해 주세요.');
      return false;
    }

    try {
      setSaving(true);

      const wordsToSave = validWords.map((word) => ({
        english: word.english.trim(),
        korean: word.korean.trim(),
        example: word.example.trim(),
      }));

      const savedWords = await addWords(wordsToSave);

      setWords((prev) => [...prev, ...savedWords]);
      return savedWords.length;
    } catch (err) {
      console.error(err);
      alert('단어 일괄 저장 중 오류가 발생했습니다.');
      return false;
    } finally {
      setSaving(false);
    }
  };

  return {
    words,
    setWords,
    loading,
    error,
    saving,
    deleting,
    handleAddWord,
    handleUpdateWord,
    handleDeleteWords,
    handleBulkSave,
  };
};
