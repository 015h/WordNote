import type { WordInput } from '../types/word';

interface UseWordActionsProps {
  chapterId: number | null;
  newWord: WordInput;
  setNewWord: (word: WordInput) => void;
  editingWordId: number | null;
  editWord: WordInput;
  setEditingWordId: (id: number | null) => void;
  bulkWords: WordInput[];
  setBulkWords: (words: WordInput[] | ((prev: WordInput[]) => WordInput[])) => void;
  setShowAddForm: (value: boolean) => void;
  addWordToList: (word: WordInput, chapterId: number) => Promise<boolean | undefined>;
  updateWordInList: (id: number, word: WordInput) => Promise<boolean>;
  saveBulkWords: (words: WordInput[], chapterId: number) => Promise<number | false>;
  notify: (message: string) => void;
}

export const useWordActions = ({
  chapterId, newWord, setNewWord, editingWordId, editWord, setEditingWordId,
  bulkWords, setBulkWords, setShowAddForm, addWordToList, updateWordInList,
  saveBulkWords, notify,
}: UseWordActionsProps) => {
  const handleAddWord = async () => {
    if (chapterId === null) { notify('먼저 단어장과 챕터를 선택해 주세요.'); return; }
    const success = await addWordToList(newWord, chapterId);
    if (success) {
      setNewWord({ english: '', korean: '', example: '' });
      setShowAddForm(false);
      notify('단어가 저장되었습니다.');
    }
  };

  const handleUpdateWord = async () => {
    if (editingWordId === null) return;
    if (await updateWordInList(editingWordId, editWord)) {
      setEditingWordId(null);
      notify('단어가 수정되었습니다.');
    }
  };

  const handleBulkSave = async () => {
    if (chapterId === null) { notify('먼저 단어장과 챕터를 선택해 주세요.'); return; }
    const result = await saveBulkWords(bulkWords, chapterId);
    if (result !== false) {
      setBulkWords([{ english: '', korean: '', example: '' }, { english: '', korean: '', example: '' }]);
      setShowAddForm(false);
      notify(`${result}개의 단어가 저장되었습니다.`);
    }
  };

  const addBulkRow = () => setBulkWords(prev => [...prev, { english: '', korean: '', example: '' }]);
  const removeBulkRow = (index: number) => setBulkWords(prev => prev.filter((_, i) => i !== index));
  return { handleAddWord, handleUpdateWord, handleBulkSave, addBulkRow, removeBulkRow };
};