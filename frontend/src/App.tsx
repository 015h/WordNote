import { useEffect, useMemo, useState } from 'react';
import './App.css';
import type { Book, Chapter, Word, WordInput } from './types/word';
import { useWords } from './hooks/useWords';
import { getBooks, createBook, getChapters, createChapter } from './api/bookApi';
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
  const { words, loading, error, saving, deleting,
    handleAddWord: addWordToList, handleUpdateWord: updateWordInList,
    handleDeleteWords: deleteWordsFromList, handleBulkSave: saveBulkWords } = useWords();
  const [activeMenu, setActiveMenu] = useState('home');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [newWord, setNewWord] = useState<WordInput>({ english: '', korean: '', example: '' });
  const [editingWordId, setEditingWordId] = useState<number | null>(null);
  const [editWord, setEditWord] = useState<WordInput>({ english: '', korean: '', example: '' });
  const [bulkWords, setBulkWords] = useState<WordInput[]>([
    { english: '', korean: '', example: '' }, { english: '', korean: '', example: '' },
  ]);
  const [addMode, setAddMode] = useState<'single' | 'bulk' | 'excel'>('single');

  useEffect(() => {
    getBooks().then(data => {
      setBooks(data);
      if (data.length) setSelectedBookId(data[0].id);
    }).catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedBookId === null) {
      setChapters([]);
      setSelectedChapterId(null);
      return;
    }
    let active = true;
    getChapters(selectedBookId).then(data => {
      if (!active) return;
      setChapters(data);
      setSelectedChapterId(current => current !== null && data.some(c => c.id === current)
        ? current : (data[0]?.id ?? null));
    }).catch(err => console.error(err));
    return () => { active = false; };
  }, [selectedBookId]);

  const handleCreateBook = async () => {
    const title = window.prompt('새 단어장 이름을 입력해 주세요.');
    if (!title?.trim()) return;
    try {
      const book = await createBook(title.trim());
      setBooks(prev => [...prev, book]);
      setSelectedBookId(book.id);
      setSelectedChapterId(null);
      setShowAddForm(false);
    } catch (err) { alert(err instanceof Error ? err.message : '단어장 생성에 실패했습니다.'); }
  };

  const handleCreateChapter = async () => {
    if (selectedBookId === null) { alert('먼저 단어장을 선택해 주세요.'); return; }
    const title = window.prompt('새 챕터 이름을 입력해 주세요.');
    if (!title?.trim()) return;
    try {
      const chapter = await createChapter(selectedBookId, title.trim());
      setChapters(prev => [...prev, chapter]);
      setSelectedChapterId(chapter.id);
      setShowAddForm(false);
    } catch (err) { alert(err instanceof Error ? err.message : '챕터 생성에 실패했습니다.'); }
  };

  const addWordForChapter = (word: WordInput) =>
    selectedChapterId === null ? Promise.resolve(false) : addWordToList(word, selectedChapterId);
  const saveWordsForChapter = (items: WordInput[]) =>
    selectedChapterId === null ? Promise.resolve(false) : saveBulkWords(items, selectedChapterId);

  const { selectedFile, setSelectedFile, excelPreview, setExcelPreview,
    excelLoading, excelSaving, handleExcelPreview, handleExcelSave } = useExcelUpload({
      saveBulkWords: saveWordsForChapter, closeAddForm: () => setShowAddForm(false),
    });

  const { handleAddWord, handleUpdateWord, handleBulkSave, addBulkRow, removeBulkRow } = useWordActions({
    chapterId: selectedChapterId, newWord, setNewWord, editingWordId, editWord, setEditingWordId,
    bulkWords, setBulkWords, setShowAddForm, addWordToList: addWordForChapter,
    updateWordInList, saveBulkWords: saveWordsForChapter,
  });

  const selectedWords = useMemo(
    () => selectedChapterId === null ? [] : words.filter(word => word.chapterId === selectedChapterId),
    [words, selectedChapterId],
  );
  const filteredWords = useMemo(() => selectedWords.filter(word =>
    word.english.toLowerCase().includes(search.toLowerCase()) || word.korean.includes(search)
  ), [selectedWords, search]);

  const startEditingWord = (word: Word) => {
    setEditingWordId(word.id);
    setEditWord({ english: word.english, korean: word.korean, example: word.example || '' });
  };
  const { isManageMode, setIsManageMode, selectedWordIds, toggleWordSelection, toggleSelectAll,
    cancelManageMode, handleDeleteSelectedWords, handleEditSelectedWord } = useWordManagement({
      words: selectedWords, filteredWords, deleteWordsFromList, startEditingWord,
    });
  const activeLabel = menus.find(menu => menu.id === activeMenu)?.label;

  return (
    <div className="app">
      <Sidebar menus={menus} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
      <main className="main">
        <Header activeLabel={activeLabel} isAdminLoggedIn={isAdminLoggedIn}
          onLoginSuccess={() => setIsAdminLoggedIn(true)} onLogout={() => setIsAdminLoggedIn(false)} />
        <div className="content">
          {activeMenu === 'home' && <HomePage wordCount={words.length} />}
          {activeMenu === 'books' && <WordPage
            books={books} chapters={chapters} selectedBookId={selectedBookId} selectedChapterId={selectedChapterId}
            onSelectBook={id => { setSelectedBookId(id); setSelectedChapterId(null); setShowAddForm(false); }}
            onSelectChapter={id => { setSelectedChapterId(id); setShowAddForm(false); }}
            onCreateBook={handleCreateBook} onCreateChapter={handleCreateChapter}
            isAdminLoggedIn={isAdminLoggedIn} words={selectedWords} filteredWords={filteredWords}
            loading={loading} error={error} saving={saving} deleting={deleting} search={search} setSearch={setSearch}
            isManageMode={isManageMode} setIsManageMode={setIsManageMode} selectedWordIds={selectedWordIds}
            toggleSelectAll={toggleSelectAll} toggleWordSelection={toggleWordSelection}
            handleEditSelectedWord={handleEditSelectedWord} handleDeleteSelectedWords={handleDeleteSelectedWords}
            cancelManageMode={cancelManageMode} showAddForm={showAddForm} setShowAddForm={setShowAddForm}
            addMode={addMode} setAddMode={setAddMode} newWord={newWord} setNewWord={setNewWord}
            handleAddWord={handleAddWord} bulkWords={bulkWords} setBulkWords={setBulkWords}
            addBulkRow={addBulkRow} removeBulkRow={removeBulkRow} handleBulkSave={handleBulkSave}
            selectedFile={selectedFile} setSelectedFile={setSelectedFile} excelPreview={excelPreview}
            setExcelPreview={setExcelPreview} excelLoading={excelLoading} excelSaving={excelSaving}
            handleExcelPreview={handleExcelPreview} handleExcelSave={handleExcelSave}
            editingWordId={editingWordId} editWord={editWord} setEditWord={setEditWord}
            handleUpdateWord={handleUpdateWord} setEditingWordId={setEditingWordId}
          />}
          {activeMenu === 'memorize' && <MemorizePage words={selectedWords} books={books} chapters={chapters}
            selectedBookId={selectedBookId} selectedChapterId={selectedChapterId}
            onSelectBook={setSelectedBookId} onSelectChapter={setSelectedChapterId} />}
          {activeMenu === 'test' && <TestPage words={selectedWords} books={books} chapters={chapters}
            selectedBookId={selectedBookId} selectedChapterId={selectedChapterId}
            onSelectBook={setSelectedBookId} onSelectChapter={setSelectedChapterId} />}
          {activeMenu === 'print' && <PrintPage words={selectedWords} books={books} chapters={chapters}
            selectedBookId={selectedBookId} selectedChapterId={selectedChapterId}
            onSelectBook={setSelectedBookId} onSelectChapter={setSelectedChapterId} />}
          <section className="quick-section">
            <h3>빠른 학습 메뉴</h3>
            <div className="quick-grid">
              <button onClick={() => setActiveMenu('memorize')} className="quick-card">
                <span className="quick-icon">◉</span><strong>단어 암기</strong>
                <span>선택한 챕터의 단어 학습하기</span><b>시작하기 →</b>
              </button>
              <button onClick={() => setActiveMenu('test')} className="quick-card">
                <span className="quick-icon purple">✎</span><strong>랜덤 테스트</strong>
                <span>선택한 챕터에서 테스트하기</span><b>시작하기 →</b>
              </button>
              <button onClick={() => setActiveMenu('print')} className="quick-card">
                <span className="quick-icon orange">▧</span><strong>프린트 단어장</strong>
                <span>선택한 챕터로 시험지 만들기</span><b>만들기 →</b>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
export default App;