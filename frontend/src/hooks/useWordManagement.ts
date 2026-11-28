import { useState } from 'react';
import type { Word } from '../types/word';

interface UseWordManagementProps {
  words: Word[];
  filteredWords: Word[];
  deleteWordsFromList: (ids: number[]) => Promise<boolean>;
  startEditingWord: (word: Word) => void;
}

export const useWordManagement = ({
  words,
  filteredWords,
  deleteWordsFromList,
  startEditingWord,
}: UseWordManagementProps) => {
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedWordIds, setSelectedWordIds] = useState<number[]>([]);

  // 단어 선택 및 해제
  const toggleWordSelection = (id: number) => {
    setSelectedWordIds((prev) =>
      prev.includes(id)
        ? prev.filter((wordId) => wordId !== id)
        : [...prev, id]
    );
  };

  // 현재 검색 결과 전체 선택 및 해제
  const toggleSelectAll = () => {
    const visibleIds = filteredWords.map((word) => word.id);

    const allSelected = visibleIds.every((id) =>
      selectedWordIds.includes(id)
    );

    if (allSelected) {
      setSelectedWordIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedWordIds((prev) =>
        [...new Set([...prev, ...visibleIds])]
      );
    }
  };

  // 관리 모드 종료
  const cancelManageMode = () => {
    setIsManageMode(false);
    setSelectedWordIds([]);
  };

  // 선택한 단어 삭제
  const handleDeleteSelectedWords = async () => {
    if (selectedWordIds.length === 0) {
      alert('삭제할 단어를 선택해 주세요.');
      return;
    }

    const confirmed = window.confirm(
      `선택한 ${selectedWordIds.length}개의 단어를 삭제하시겠습니까?`
    );

    if (!confirmed) return;

    const success = await deleteWordsFromList(selectedWordIds);

    if (success) {
      alert('선택한 단어가 삭제되었습니다.');
      cancelManageMode();
    }
  };

  // 선택한 단어 수정
  const handleEditSelectedWord = () => {
    if (selectedWordIds.length !== 1) {
      alert('수정할 단어를 하나만 선택해 주세요.');
      return;
    }

    const word = words.find(
      (item) => item.id === selectedWordIds[0]
    );

    if (!word) return;

    startEditingWord(word);
    setIsManageMode(false);
    setSelectedWordIds([]);
  };

  return {
    isManageMode,
    setIsManageMode,
    selectedWordIds,
    toggleWordSelection,
    toggleSelectAll,
    cancelManageMode,
    handleDeleteSelectedWords,
    handleEditSelectedWord,
  };
};
