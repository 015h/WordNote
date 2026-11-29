import { useMemo, useState } from 'react';
import './App.css';
import type { Word, WordInput } from './types/word';
import { useWords } from './hooks/useWords';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomePage from './pages/HomePage';
import WordPage from './pages/WordPage';
import MemorizePage from './pages/MemorizePage';
import TestPage from './pages/TestPage';
import PrintPage from './pages/PrintPage';
import { useExcelUpload } from './hooks/useExcelUpload';
import { useWordActions } from './hooks/useWordActions';
import { useWordManagement } from './hooks/useWordManagement';


const menus = [
  { id: 'home', icon: '⌂', label: '대시보드' },
  { id: 'books', icon: '▤', label: '내 단어장' },
  { id: 'memorize', icon: '◉', label: '단어 암기' },
  { id: 'test', icon: '✎', label: '랜덤 테스트' },
  { id: 'print', icon: '▧', label: '프린트 단어장' },
];

function App() {
  const {
    words,
    loading,
    error,
    saving,
    deleting,
    handleAddWord: addWordToList,
    handleUpdateWord: updateWordInList,
    handleDeleteWords: deleteWordsFromList,
    handleBulkSave: saveBulkWords,
  } = useWords();
  const [activeMenu, setActiveMenu] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newWord, setNewWord] = useState({
    english: '',
    korean: '',
    example: '',
  });

  // 단어 수정
  const [editingWordId, setEditingWordId] = useState<number | null>(null);
  const [editWord, setEditWord] = useState({
    english: '',
    korean: '',
    example: '',
  });

  // 여러 단어 직접 입력 관리
  const [bulkWords, setBulkWords] = useState<WordInput[]>([
    { english: '', korean: '', example: '' },
    { english: '', korean: '', example: '' },
  ]);

  // 엑셀 파일 업로드, 미리보기 및 저장 기능
  const {
    selectedFile,
    setSelectedFile,
    excelPreview,
    setExcelPreview,
    excelLoading,
    excelSaving,
    handleExcelPreview,
    handleExcelSave,
  } = useExcelUpload({
    saveBulkWords,
    closeAddForm: () => setShowAddForm(false),
  });

  // 등록 화면 선택
  const [addMode, setAddMode] = useState<'single' | 'bulk' | 'excel'>('single');

  const {
    handleAddWord,
    handleUpdateWord,
    handleBulkSave,
    addBulkRow,
    removeBulkRow,
  } = useWordActions({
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
  });

  // 수정할 단어 선택
  const startEditingWord = (word: Word) => {
    setEditingWordId(word.id);

    setEditWord({
      english: word.english,
      korean: word.korean,
      example: word.example || '',
    });
  };

  const filteredWords = useMemo(() => {
    return words.filter(
      (word) =>
        word.english.toLowerCase().includes(search.toLowerCase()) ||
        word.korean.includes(search)
    );
  }, [words, search]);

  const {
    isManageMode,
    setIsManageMode,
    selectedWordIds,
    toggleWordSelection,
    toggleSelectAll,
    cancelManageMode,
    handleDeleteSelectedWords,
    handleEditSelectedWord,
  } = useWordManagement({
    words,
    filteredWords,
    deleteWordsFromList: deleteWordsFromList,
    startEditingWord,
  });

  const activeLabel = menus.find(
    (menu) => menu.id === activeMenu
  )?.label;

  return (
    <div className="app">
      <Sidebar
        menus={menus}
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
      />

      <main className="main">
        <Header
          activeLabel={activeLabel}
          isAdminLoggedIn={isAdminLoggedIn}
          onLoginSuccess={() => setIsAdminLoggedIn(true)}
          onLogout={() => setIsAdminLoggedIn(false)}
        />

        <div className="content">
          {activeMenu === 'home' && (
            <HomePage wordCount={words.length} />
          )}
          {activeMenu === 'books' && (
            <WordPage
              isAdminLoggedIn={isAdminLoggedIn}
              words={words}
              filteredWords={filteredWords}
              loading={loading}
              error={error}
              saving={saving}
              deleting={deleting}
              search={search}
              setSearch={setSearch}
              isManageMode={isManageMode}
              setIsManageMode={setIsManageMode}
              selectedWordIds={selectedWordIds}
              toggleSelectAll={toggleSelectAll}
              toggleWordSelection={toggleWordSelection}
              handleEditSelectedWord={handleEditSelectedWord}
              handleDeleteSelectedWords={handleDeleteSelectedWords}
              cancelManageMode={cancelManageMode}
              showAddForm={showAddForm}
              setShowAddForm={setShowAddForm}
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
              editingWordId={editingWordId}
              editWord={editWord}
              setEditWord={setEditWord}
              handleUpdateWord={handleUpdateWord}
              setEditingWordId={setEditingWordId}
            />
          )}

          {activeMenu === 'memorize' && (
            <MemorizePage words={words} />
          )}

          {activeMenu === 'test' && (
            <TestPage words={words} />
          )}

          {activeMenu === 'print' && (
            <PrintPage words={words} />
          )}

          <section className="quick-section">
            <h3>빠른 학습 메뉴</h3>

            <div className="quick-grid">
              <button
                onClick={() => setActiveMenu('memorize')}
                className="quick-card"
              >
                <span className="quick-icon">◉</span>
                <strong>단어 암기</strong>
                <span>영어와 한글 뜻을 보며 학습하기</span>
                <b>시작하기 →</b>
              </button>

              <button
                onClick={() => setActiveMenu('test')}
                className="quick-card"
              >
                <span className="quick-icon purple">✎</span>
                <strong>랜덤 테스트</strong>
                <span>무작위 순서로 단어 테스트하기</span>
                <b>시작하기 →</b>
              </button>

              <button
                onClick={() => setActiveMenu('print')}
                className="quick-card"
              >
                <span className="quick-icon orange">▧</span>
                <strong>프린트 단어장</strong>
                <span>A4 시험지와 정답지 만들기</span>
                <b>만들기 →</b>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
