import { useEffect, useMemo, useState, useCallback } from 'react';
import './App.css';
import type { Book, Chapter, Word, WordInput } from './types/word';
import { useWords } from './hooks/useWords';
import { getBooks, createBook, updateBook, deleteBook, getChapters, createChapter, updateChapter, deleteChapter } from './api/bookApi';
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

type DialogState = {
  title: string;
  message: string;
  initialValue?: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: (value?: string) => Promise<void> | void;
};

function App() {
  const [notice, setNotice] = useState('');
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogValue, setDialogValue] = useState('');
  const [pendingConfirm, setPendingConfirm] = useState<((confirmed: boolean) => void) | null>(null);
  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  };
  const confirmAction = (title: string, message: string) => new Promise<boolean>(resolve => {
    setPendingConfirm(() => resolve);
    setDialog({
      title, message, confirmLabel: '삭제', danger: true,
      onConfirm: () => {
        setDialog(null);
        setPendingConfirm(null);
        resolve(true);
      }
    });
  });

  const { words, loading, error, saving, deleting,
    handleAddWord: addWordToList, handleUpdateWord: updateWordInList,
    handleDeleteWords: deleteWordsFromList, handleBulkSave: saveBulkWords } = useWords(notify);
  const [activeMenu, setActiveMenu] = useState(() => {
    const savedMenu = sessionStorage.getItem('activeMenu');

    // 실제 메뉴에 존재하는 값인지 확인
    const isValidMenu = menus.some(menu => menu.id === savedMenu);

    return isValidMenu ? savedMenu! : 'home';
  });

  useEffect(() => {
    sessionStorage.setItem('activeMenu', activeMenu);
  }, [activeMenu]);

  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const handleAdminLoginSuccess = useCallback(() => {
    setIsAdminLoggedIn(true);
  }, []);

  const handleAdminLogout = useCallback(() => {
    setIsAdminLoggedIn(false);
  }, []);
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedChapterId, setSelectedChapterId] = useState<number | null>(null);
  const [selectedChapterIds, setSelectedChapterIds] = useState<number[]>([]);
  const [expandedBookIds, setExpandedBookIds] = useState<number[]>([]);
  const [newWord, setNewWord] = useState<WordInput>({ english: '', korean: '', example: '' });
  const [editingWordId, setEditingWordId] = useState<number | null>(null);
  const [editWord, setEditWord] = useState<WordInput>({ english: '', korean: '', example: '' });
  const [bulkWords, setBulkWords] = useState<WordInput[]>([
    { english: '', korean: '', example: '' }, { english: '', korean: '', example: '' },
  ]);
  const [addMode, setAddMode] = useState<'single' | 'bulk' | 'excel'>('single');

  useEffect(() => {
    let active = true;

    const loadBooksAndChapters = async () => {
      try {
        const data = await getBooks();

        if (!active) return;

        setBooks(data);

        if (data.length > 0) {
          setSelectedBookId(data[0].id);
          setExpandedBookIds([data[0].id]);
        } else {
          setSelectedBookId(null);
        }

        const chapterLists = await Promise.all(
          data.map(book => getChapters(book.id))
        );

        if (!active) return;

        const allChapters = chapterLists.flat();
        setChapters(allChapters);

        if (allChapters.length > 0) {
          setSelectedChapterId(allChapters[0].id);
          setSelectedChapterIds([allChapters[0].id]);
        } else {
          setSelectedChapterId(null);
          setSelectedChapterIds([]);
        }
      } catch (err) {
        if (!active) return;
        notify(err instanceof Error ? err.message : '단어장을 불러오지 못했습니다.');
      }
    };

    void loadBooksAndChapters();

    return () => {
      active = false;
    };
  }, []);

  const openTextDialog = (title: string, message: string, initialValue: string, onConfirm: (value: string) => Promise<void>) => {
    setDialogValue(initialValue);
    setPendingConfirm(null);
    setDialog({
      title, message, initialValue, confirmLabel: '저장', onConfirm: async value => {
        if (!value?.trim()) { notify('이름을 입력해 주세요.'); return; }
        await onConfirm(value.trim());
        setDialog(null);
      }
    });
  };

  const handleCreateBook = () => openTextDialog('새 단어장', '단어장 이름을 입력해 주세요.', '', async title => {
    try {
      const book = await createBook(title);
      setBooks(prev => [...prev, book]);
      setSelectedBookId(book.id);
      setSelectedChapterId(null);
      setExpandedBookIds(prev =>
        prev.includes(book.id) ? prev : [...prev, book.id]
      );
      setShowAddForm(false);
      notify('단어장을 만들었습니다.');
    } catch (err) { notify(err instanceof Error ? err.message : '단어장 생성에 실패했습니다.'); }
  });

  const handleRenameBook = () => {
    const book = books.find(item => item.id === selectedBookId);
    if (!book) return;
    openTextDialog('단어장 이름 수정', '새 단어장 이름을 입력해 주세요.', book.title, async title => {
      try {
        const updated = await updateBook(book.id, title);
        setBooks(prev => prev.map(item => item.id === updated.id ? updated : item));
        notify('단어장 이름을 수정했습니다.');
      } catch (err) { notify(err instanceof Error ? err.message : '단어장 수정에 실패했습니다.'); }
    });
  };

  const handleDeleteBook = async () => {
    const book = books.find(item => item.id === selectedBookId);
    if (!book) return;

    const confirmed = await confirmAction(
      '단어장 삭제',
      `'${book.title}' 단어장을 삭제할까요? 챕터가 남아 있으면 삭제할 수 없습니다.`
    );

    if (!confirmed) return;

    try {
      await deleteBook(book.id);

      const remaining = books.filter(item => item.id !== book.id);
      const remainingChapters = chapters.filter(
        chapter => chapter.bookId !== book.id
      );

      const deletedChapterIds = chapters
        .filter(chapter => chapter.bookId === book.id)
        .map(chapter => chapter.id);

      setBooks(remaining);
      setChapters(remainingChapters);

      setSelectedChapterIds(prev =>
        prev.filter(id => !deletedChapterIds.includes(id))
      );

      setExpandedBookIds(prev =>
        prev.filter(id => id !== book.id)
      );

      const nextBookId = remaining[0]?.id ?? null;
      setSelectedBookId(nextBookId);

      const nextChapter = remainingChapters.find(
        chapter => chapter.bookId === nextBookId
      );

      setSelectedChapterId(nextChapter?.id ?? null);

      notify('단어장을 삭제했습니다.');
    } catch (err) {
      notify(err instanceof Error ? err.message : '단어장 삭제에 실패했습니다.');
    }
  };

  const handleCreateChapter = () => {
    if (selectedBookId === null) { notify('먼저 단어장을 선택해 주세요.'); return; }
    openTextDialog('새 챕터', '챕터 이름을 입력해 주세요.', '', async title => {
      try {
        const chapter = await createChapter(selectedBookId, title);
        setChapters(prev => [...prev, chapter]);
        setSelectedChapterId(chapter.id);
        setSelectedChapterIds(prev =>
          prev.includes(chapter.id) ? prev : [...prev, chapter.id]
        );

        if (selectedBookId !== null) {
          setExpandedBookIds(prev =>
            prev.includes(selectedBookId) ? prev : [...prev, selectedBookId]
          );
        }
        setShowAddForm(false);
        notify('챕터를 추가했습니다.');
      } catch (err) { notify(err instanceof Error ? err.message : '챕터 생성에 실패했습니다.'); }
    });
  };

  const handleRenameChapter = () => {
    const chapter = chapters.find(item => item.id === selectedChapterId);
    if (!chapter) return;
    openTextDialog('챕터 이름 수정', '새 챕터 이름을 입력해 주세요.', chapter.title, async title => {
      try {
        const updated = await updateChapter(chapter.id, title);
        setChapters(prev => prev.map(item => item.id === updated.id ? updated : item));
        notify('챕터 이름을 수정했습니다.');
      } catch (err) { notify(err instanceof Error ? err.message : '챕터 수정에 실패했습니다.'); }
    });
  };

  const handleDeleteChapter = async () => {
    const chapter = chapters.find(item => item.id === selectedChapterId);
    if (!chapter) return;
    const confirmed = await confirmAction('챕터 삭제', `'${chapter.title}' 챕터를 삭제할까요? 단어가 들어 있는 챕터는 먼저 단어를 삭제해야 합니다.`);
    if (!confirmed) return;
    try {
      await deleteChapter(chapter.id);
      const remaining = chapters.filter(item => item.id !== chapter.id);
      setChapters(remaining);
      const nextChapter = remaining.find(
        item => item.bookId === chapter.bookId
      );

      setSelectedChapterId(nextChapter?.id ?? null);
      setSelectedChapterIds(prev =>
        prev.filter(id => id !== chapter.id)
      );
      notify('챕터를 삭제했습니다.');
    } catch (err) { notify(err instanceof Error ? err.message : '챕터 삭제에 실패했습니다.'); }
  };

  const handleSelectBook = (id: number) => {
    setSelectedBookId(id);

    const firstChapter = chapters.find(
      chapter => chapter.bookId === id
    );

    setSelectedChapterId(firstChapter?.id ?? null);

    setExpandedBookIds(prev =>
      prev.includes(id) ? prev : [...prev, id]
    );

    setShowAddForm(false);
  };

  // 개별 챕터 선택 및 해제
  const handleToggleChapter = (chapterId: number) => {
    setSelectedChapterIds(prev =>
      prev.includes(chapterId)
        ? prev.filter(id => id !== chapterId)
        : [...prev, chapterId]
    );
  };

  // 단어장 전체 챕터 선택 및 해제
  const handleToggleBookChapters = (bookId: number) => {
    const bookChapterIds = chapters
      .filter(chapter => chapter.bookId === bookId)
      .map(chapter => chapter.id);

    if (bookChapterIds.length === 0) return;

    const allSelected = bookChapterIds.every(id =>
      selectedChapterIds.includes(id)
    );

    setSelectedChapterIds(prev =>
      allSelected
        ? prev.filter(id => !bookChapterIds.includes(id))
        : [...new Set([...prev, ...bookChapterIds])]
    );
  };

  // 단어장 접기 및 펼치기
  const handleToggleBookExpand = (bookId: number) => {
    setExpandedBookIds(prev =>
      prev.includes(bookId)
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    );
  };

  const addWordForChapter = (word: WordInput) =>
    selectedChapterId === null ? Promise.resolve(false) : addWordToList(word, selectedChapterId);
  const saveWordsForChapter = (
    items: WordInput[]
  ): Promise<number | false> =>
    selectedChapterId === null
      ? Promise.resolve<number | false>(false)
      : saveBulkWords(items, selectedChapterId);

  const { selectedFile, setSelectedFile, excelPreview, setExcelPreview,
    excelLoading, excelSaving, handleExcelPreview, handleExcelSave } = useExcelUpload({
      saveBulkWords: saveWordsForChapter, closeAddForm: () => setShowAddForm(false), notify,
    });

  const { handleAddWord, handleUpdateWord, handleBulkSave, addBulkRow, removeBulkRow } = useWordActions({
    chapterId: selectedChapterId, newWord, setNewWord, editingWordId, editWord, setEditingWordId,
    bulkWords, setBulkWords, setShowAddForm, addWordToList: addWordForChapter,
    updateWordInList, saveBulkWords: saveWordsForChapter, notify,
  });

  const selectedWords = useMemo(
    () => words.filter(word =>
      word.chapterId !== null &&
      word.chapterId !== undefined &&
      selectedChapterIds.includes(word.chapterId)
    ),
    [words, selectedChapterIds],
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
      words: selectedWords, filteredWords, deleteWordsFromList, startEditingWord, notify, confirmAction,
    });
  const activeLabel = menus.find(menu => menu.id === activeMenu)?.label;

  return (
    <div className="app">
      <Sidebar menus={menus} activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
      <main className="main">
        <Header
          activeLabel={activeLabel}
          isAdminLoggedIn={isAdminLoggedIn}
          onLoginSuccess={handleAdminLoginSuccess}
          onLogout={handleAdminLogout}
        />
        <div className="content">
          {activeMenu === 'home' && <HomePage wordCount={words.length} />}
          {activeMenu === 'books' && <WordPage
            books={books} chapters={chapters} selectedBookId={selectedBookId} selectedChapterId={selectedChapterId}
            selectedChapterIds={selectedChapterIds}
            expandedBookIds={expandedBookIds}
            onToggleChapter={handleToggleChapter}
            onToggleBookChapters={handleToggleBookChapters}
            onToggleBookExpand={handleToggleBookExpand}
            onSelectBook={handleSelectBook}
            onSelectChapter={id => { setSelectedChapterId(id); setShowAddForm(false); }}
            onCreateBook={handleCreateBook} onCreateChapter={handleCreateChapter}
            onRenameBook={handleRenameBook} onDeleteBook={handleDeleteBook}
            onRenameChapter={handleRenameChapter} onDeleteChapter={handleDeleteChapter}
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
          {activeMenu === 'print' && (
            <PrintPage
              words={selectedWords}
              books={books}
              chapters={chapters}
              selectedChapterIds={selectedChapterIds}
              onToggleChapter={handleToggleChapter}
              onToggleBookChapters={handleToggleBookChapters}
            />
          )}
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

      {notice && <div className="toast-notice" role="status">{notice}</div>}
      {dialog && <div className="dialog-backdrop" onMouseDown={event => {
        if (event.target === event.currentTarget) {
          pendingConfirm?.(false);
          setPendingConfirm(null);
          setDialog(null);
        }
      }}>
        <div className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
          <h3 id="dialog-title">{dialog.title}</h3>
          <p>{dialog.message}</p>
          {dialog.initialValue !== undefined && <input
            autoFocus value={dialogValue} onChange={event => setDialogValue(event.target.value)}
            onKeyDown={event => { if (event.key === 'Enter') void dialog.onConfirm(dialogValue); }}
            placeholder="이름 입력" />}
          <div className="dialog-actions">
            <button className="cancel-button" onClick={() => {
              pendingConfirm?.(false);
              setPendingConfirm(null);
              setDialog(null);
            }}>취소</button>
            <button className={dialog.danger ? 'delete-button' : 'primary-button'}
              onClick={() => void dialog.onConfirm(dialogValue)}>{dialog.confirmLabel ?? '확인'}</button>
          </div>
        </div>
      </div>}
    </div>
  );
}
export default App;