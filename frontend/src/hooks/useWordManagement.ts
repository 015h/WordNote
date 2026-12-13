
import { useState } from 'react';
import type { Word } from '../types/word';

interface UseWordManagementProps {
  words: Word[];
  filteredWords: Word[];
  deleteWordsFromList: (ids: number[]) => Promise<boolean>;
  startEditingWord: (word: Word) => void;
  notify: (message: string) => void;
  confirmAction: (title: string, message: string) => Promise<boolean>;
}

export const useWordManagement = ({
  words,
  filteredWords,
  deleteWordsFromList,
  startEditingWord,
  notify,
  confirmAction,
}: UseWordManagementProps) => {
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedWordIds, setSelectedWordIds] = useState<number[]>([]);

  const toggleWordSelection = (id: number) => {
    setSelectedWordIds(prev =>
      prev.includes(id)
        ? prev.filter(wordId => wordId !== id)
        : [...prev, id]
    );
  };

  // 전달받은 단어 목록만 전체 선택 / 해제
  const toggleSelectAll = (targetWords: Word[] = filteredWords) => {
    const targetIds = targetWords.map(word => word.id);

    const allSelected =
      targetIds.length > 0 &&
      targetIds.every(id => selectedWordIds.includes(id));

    setSelectedWordIds(prev =>
      allSelected
        ? prev.filter(id => !targetIds.includes(id))
        : [...new Set([...prev, ...targetIds])]
    );
  };

  const cancelManageMode = () => {
    setIsManageMode(false);
    setSelectedWordIds([]);
  };

  const handleDeleteSelectedWords = async () => {
    if (!selectedWordIds.length) {
      notify('삭제할 단어를 선택해 주세요.');
      return;
    }

    const confirmed = await confirmAction(
      '단어 삭제',
      `선택한 ${selectedWordIds.length}개의 단어를 삭제하시겠습니까? 삭제한 단어는 복구할 수 없습니다.`,
    );

    if (!confirmed) return;

    if (await deleteWordsFromList(selectedWordIds)) {
      notify('선택한 단어가 삭제되었습니다.');
      cancelManageMode();
    }
  };

  const handleEditSelectedWord = () => {
    if (selectedWordIds.length !== 1) {
      notify('수정할 단어를 하나만 선택해 주세요.');
      return;
    }

    const word = words.find(item => item.id === selectedWordIds[0]);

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
