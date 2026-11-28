import type { WordInput, ExcelWord } from '../types/word';

interface WordFormProps {
  addMode: 'single' | 'bulk' | 'excel';
  setAddMode: (mode: 'single' | 'bulk' | 'excel') => void;

  newWord: WordInput;
  setNewWord: (word: WordInput) => void;
  handleAddWord: () => void;

  bulkWords: WordInput[];
  setBulkWords: (words: WordInput[] | ((prev: WordInput[]) => WordInput[])) => void;
  addBulkRow: () => void;
  removeBulkRow: (index: number) => void;
  handleBulkSave: () => void;

  selectedFile: File | null;
  setSelectedFile: (file: File | null) => void;
  excelPreview: ExcelWord[];
  setExcelPreview: (words: ExcelWord[]) => void;
  excelLoading: boolean;
  excelSaving: boolean;
  handleExcelPreview: () => void;
  handleExcelSave: () => void;

  saving: boolean;
  onClose: () => void;
}

function WordForm({
  addMode,
  setAddMode,
  newWord,
  setNewWord,
  handleAddWord,
  bulkWords,
  setBulkWords,
  addBulkRow,
  removeBulkRow,
  handleBulkSave,
  selectedFile,
  setSelectedFile,
  excelPreview,
  setExcelPreview,
  excelLoading,
  excelSaving,
  handleExcelPreview,
  handleExcelSave,
  saving,
  onClose,
}: WordFormProps) {
  return (
    <div className="add-word-form registration-panel">
      <div className="registration-heading">
        <h3>단어 등록</h3>
        <button className="cancel-button" onClick={onClose}>
          닫기
        </button>
      </div>

      <div className="registration-tabs">
        <button
          className={addMode === 'single' ? 'selected' : ''}
          onClick={() => setAddMode('single')}
        >
          개별 추가
        </button>

        <button
          className={addMode === 'bulk' ? 'selected' : ''}
          onClick={() => setAddMode('bulk')}
        >
          여러 단어 입력
        </button>

        <button
          className={addMode === 'excel' ? 'selected' : ''}
          onClick={() => setAddMode('excel')}
        >
          엑셀 등록
        </button>
      </div>

      {addMode === 'single' && (
        <div className="registration-content">
          <h4>새 단어 등록</h4>

          <input
            type="text"
            placeholder="영어 단어"
            value={newWord.english}
            onChange={(e) =>
              setNewWord({ ...newWord, english: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="한글 뜻"
            value={newWord.korean}
            onChange={(e) =>
              setNewWord({ ...newWord, korean: e.target.value })
            }
          />

          <input
            type="text"
            placeholder="예문 (선택 사항)"
            value={newWord.example}
            onChange={(e) =>
              setNewWord({ ...newWord, example: e.target.value })
            }
          />

          <div className="form-actions">
            <button
              className="primary-button"
              onClick={handleAddWord}
              disabled={saving}
            >
              {saving ? '저장 중...' : '저장하기'}
            </button>
          </div>
        </div>
      )}

      {addMode === 'bulk' && (
        <div className="registration-content">
          <h4>여러 단어 직접 입력</h4>
          <p>한 행에 한 단어씩 입력해 주세요.</p>

          <div className="bulk-input-table">
            <div className="bulk-input-header">
              <span>영어 단어</span>
              <span>한글 뜻</span>
              <span>예문 (선택)</span>
              <span>삭제</span>
            </div>

            {bulkWords.map((word, index) => (
              <div className="bulk-input-row" key={index}>
                <input
                  value={word.english}
                  placeholder="영어"
                  onChange={(e) =>
                    setBulkWords((prev) =>
                      prev.map((item, i) =>
                        i === index
                          ? { ...item, english: e.target.value }
                          : item
                      )
                    )
                  }
                />

                <input
                  value={word.korean}
                  placeholder="한글 뜻"
                  onChange={(e) =>
                    setBulkWords((prev) =>
                      prev.map((item, i) =>
                        i === index
                          ? { ...item, korean: e.target.value }
                          : item
                      )
                    )
                  }
                />

                <input
                  value={word.example}
                  placeholder="예문"
                  onChange={(e) =>
                    setBulkWords((prev) =>
                      prev.map((item, i) =>
                        i === index
                          ? { ...item, example: e.target.value }
                          : item
                      )
                    )
                  }
                />

                <button
                  className="remove-row-button"
                  onClick={() => removeBulkRow(index)}
                  disabled={bulkWords.length <= 1}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="form-actions">
            <button className="cancel-button" onClick={addBulkRow}>
              + 행 추가
            </button>

            <button
              className="primary-button"
              onClick={handleBulkSave}
              disabled={saving}
            >
              {saving ? '저장 중...' : '전체 단어 저장'}
            </button>
          </div>
        </div>
      )}

      {addMode === 'excel' && (
        <div className="registration-content">
          <h4>엑셀 파일 등록</h4>

          <p>
            첫 번째 행은 제목으로 사용합니다.
            A열은 영어, B열은 한글 뜻, C열은 예문입니다.
          </p>

          <div className="excel-upload-area">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(e) => {
                setSelectedFile(e.target.files?.[0] ?? null);
                setExcelPreview([]);
              }}
            />

            {selectedFile && (
              <p>선택한 파일: {selectedFile.name}</p>
            )}

            <button
              className="primary-button"
              onClick={handleExcelPreview}
              disabled={excelLoading}
            >
              {excelLoading ? '파일 읽는 중...' : '엑셀 미리보기'}
            </button>
          </div>

          {excelPreview.length > 0 && (
            <div className="excel-preview">
              <h4>미리보기 ({excelPreview.length}개 단어)</h4>

              <div className="word-table-wrap">
                <table className="word-table">
                  <thead>
                    <tr>
                      <th>번호</th>
                      <th>영어 단어</th>
                      <th>한글 뜻</th>
                      <th>예문</th>
                    </tr>
                  </thead>

                  <tbody>
                    {excelPreview.map((word, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td className="english">{word.english}</td>
                        <td>{word.korean}</td>
                        <td>{word.example || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="form-actions">
                <button
                  className="primary-button"
                  onClick={handleExcelSave}
                  disabled={excelSaving}
                >
                  {excelSaving ? '저장 중...' : '확인 후 전체 저장'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default WordForm;
