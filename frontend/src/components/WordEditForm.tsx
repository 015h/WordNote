import type { WordInput } from '../types/word';

interface WordEditFormProps {
  editWord: WordInput;
  setEditWord: (word: WordInput) => void;
  handleUpdateWord: () => void;
  saving: boolean;
  onCancel: () => void;
}

function WordEditForm({
  editWord,
  setEditWord,
  handleUpdateWord,
  saving,
  onCancel,
}: WordEditFormProps) {
  return (
    <div className="add-word-form edit-word-form">
      <h3>단어 수정</h3>

      <input
        type="text"
        placeholder="영어 단어"
        value={editWord.english}
        onChange={(e) =>
          setEditWord({ ...editWord, english: e.target.value })
        }
      />

      <input
        type="text"
        placeholder="한글 뜻"
        value={editWord.korean}
        onChange={(e) =>
          setEditWord({ ...editWord, korean: e.target.value })
        }
      />

      <input
        type="text"
        placeholder="예문 (선택 사항)"
        value={editWord.example}
        onChange={(e) =>
          setEditWord({ ...editWord, example: e.target.value })
        }
      />

      <div className="form-actions">
        <button
          className="primary-button"
          onClick={handleUpdateWord}
          disabled={saving}
        >
          {saving ? '수정 중...' : '수정 완료'}
        </button>

        <button
          className="cancel-button"
          onClick={onCancel}
        >
          취소
        </button>
      </div>
    </div>
  );
}

export default WordEditForm;
