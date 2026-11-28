import type { WordInput } from '../types/word';

interface UseWordActionsProps {
  newWord: WordInput;
  setNewWord: (word: WordInput) => void;

  editingWordId: number | null;
  editWord: WordInput;
  setEditingWordId: (id: number | null) => void;

  bulkWords: WordInput[];
  setBulkWords: (
    words: WordInput[] | ((prev: WordInput[]) => WordInput[])
  ) => void;

  setShowAddForm: (value: boolean) => void;

  addWordToList: (word: WordInput) => Promise<boolean | undefined>;
  updateWordInList: (
    id: number,
    word: WordInput
  ) => Promise<boolean>;
  saveBulkWords: (words: WordInput[]) => Promise<number | false>;
}

export const useWordActions = ({
  newWord,
  setNewWord,
  editingWordId,
  editWord,
  setEditingWordId,
  bulkWords,
  setBulkWords,
  setShowAddForm,
  addWordToList,
  updateWordInList,
  saveBulkWords,
}: UseWordActionsProps) => {

  // 단어 한 개 등록
  const handleAddWord = async () => {
    const success = await addWordToList(newWord);

    if (success) {
      setNewWord({
        english: '',
        korean: '',
        example: '',
      });

      setShowAddForm(false);
      alert('단어가 저장되었습니다.');
    }
  };

  // 단어 수정
  const handleUpdateWord = async () => {
    if (editingWordId === null) return;

    const success = await updateWordInList(editingWordId, editWord);

    if (success) {
      setEditingWordId(null);
      alert('단어가 수정되었습니다.');
    }
  };

  // 여러 단어 일괄 저장
  const handleBulkSave = async () => {
    const result = await saveBulkWords(bulkWords);

    if (result !== false) {
      setBulkWords([
        { english: '', korean: '', example: '' },
        { english: '', korean: '', example: '' },
      ]);

      setShowAddForm(false);
      alert(`${result}개의 단어가 저장되었습니다.`);
    }
  };

  // 여러 단어 입력 행 추가
  const addBulkRow = () => {
    setBulkWords((prev) => [
      ...prev,
      { english: '', korean: '', example: '' },
    ]);
  };

  // 여러 단어 입력 행 삭제
  const removeBulkRow = (index: number) => {
    setBulkWords((prev) => prev.filter((_, i) => i !== index));
  };

  return {
    handleAddWord,
    handleUpdateWord,
    handleBulkSave,
    addBulkRow,
    removeBulkRow,
  };
};
