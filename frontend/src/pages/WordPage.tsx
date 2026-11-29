import type { Word, WordInput, ExcelWord } from '../types/word';
import WordForm from '../components/WordForm';
import WordEditForm from '../components/WordEditForm';
import WordTable from '../components/WordTable';
import SearchBar from '../components/SearchBar';

interface WordPageProps {
  words: Word[];
  isAdminLoggedIn: boolean;
  filteredWords: Word[];
  loading: boolean;
  error: string;
  saving: boolean;
  deleting: boolean;

  search: string;
  setSearch: (value: string) => void;

  isManageMode: boolean;
  setIsManageMode: (value: boolean) => void;
  selectedWordIds: number[];
  toggleSelectAll: () => void;
  toggleWordSelection: (id: number) => void;
  handleEditSelectedWord: () => void;
  handleDeleteSelectedWords: () => void;
  cancelManageMode: () => void;

  showAddForm: boolean;
  setShowAddForm: (value: boolean) => void;
  addMode: 'single' | 'bulk' | 'excel';
  setAddMode: (mode: 'single' | 'bulk' | 'excel') => void;

  newWord: WordInput;
  setNewWord: (word: WordInput) => void;
  handleAddWord: () => void;

  bulkWords: WordInput[];
  setBulkWords: (
    words: WordInput[] | ((prev: WordInput[]) => WordInput[])
  ) => void;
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

  editingWordId: number | null;
  editWord: WordInput;
  setEditWord: (word: WordInput) => void;
  handleUpdateWord: () => void;
  setEditingWordId: (id: number | null) => void;

}

function WordPage({
  words,
  isAdminLoggedIn,
  filteredWords,
  loading,
  error,
  saving,
  deleting,
  search,
  setSearch,
  isManageMode,
  setIsManageMode,
  selectedWordIds,
  toggleSelectAll,
  toggleWordSelection,
  handleEditSelectedWord,
  handleDeleteSelectedWords,
  cancelManageMode,
  showAddForm,
  setShowAddForm,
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
  editingWordId,
  editWord,
  setEditWord,
  handleUpdateWord,
  setEditingWordId,
}: WordPageProps) {
  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h3>단어 목록</h3>
          <p>등록된 영어 단어와 뜻을 확인할 수 있습니다.</p>
        </div>

        <div className="heading-actions">
          <SearchBar
            search={search}
            setSearch={setSearch}
          />

          {isAdminLoggedIn && (!isManageMode ? (
            <button
              className="secondary-button"
              onClick={() => setIsManageMode(true)}
            >
              관리
            </button>
          ) : (
            <>
              <button
                className="primary-button"
                onClick={handleEditSelectedWord}
                disabled={selectedWordIds.length !== 1}
              >
                수정
              </button>

              <button
                className="delete-button"
                onClick={handleDeleteSelectedWords}
                disabled={selectedWordIds.length === 0 || deleting}
              >
                {deleting ? '삭제 중...' : '삭제'}
              </button>

              <button
                className="cancel-button"
                onClick={cancelManageMode}
              >
                취소
              </button>
            </>
          ))}

          {isAdminLoggedIn && !isManageMode && (
            <button
              className="primary-button"
              onClick={() => setShowAddForm(true)}
            >
              + 단어 추가
            </button>
          )}

        </div>
      </div>

      {isAdminLoggedIn && showAddForm && (
        <WordForm
          addMode={addMode}
          setAddMode={setAddMode}
          newWord={newWord}
          setNewWord={setNewWord}
          handleAddWord={handleAddWord}
          bulkWords={bulkWords}
          setBulkWords={setBulkWords}
          addBulkRow={addBulkRow}
          removeBulkRow={removeBulkRow}
          handleBulkSave={handleBulkSave}
          selectedFile={selectedFile}
          setSelectedFile={setSelectedFile}
          excelPreview={excelPreview}
          setExcelPreview={setExcelPreview}
          excelLoading={excelLoading}
          excelSaving={excelSaving}
          handleExcelPreview={handleExcelPreview}
          handleExcelSave={handleExcelSave}
          saving={saving}
          onClose={() => setShowAddForm(false)}
        />
      )}

      {isAdminLoggedIn && editingWordId !== null && (
        <WordEditForm
          editWord={editWord}
          setEditWord={setEditWord}
          handleUpdateWord={handleUpdateWord}
          saving={saving}
          onCancel={() => setEditingWordId(null)}
        />
      )}

      <WordTable
        words={words}
        filteredWords={filteredWords}
        loading={loading}
        error={error}
        isManageMode={isManageMode}
        selectedWordIds={selectedWordIds}
        toggleSelectAll={toggleSelectAll}
        toggleWordSelection={toggleWordSelection}
      />

      <div className="table-footer">
        총 {filteredWords.length}개의 단어
      </div>
    </section>
  );
}

export default WordPage;
