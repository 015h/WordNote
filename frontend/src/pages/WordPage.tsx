import type { Book, Chapter, Word, WordInput, ExcelWord } from '../types/word';
import WordForm from '../components/WordForm';
import WordEditForm from '../components/WordEditForm';
import WordTable from '../components/WordTable';
import SearchBar from '../components/SearchBar';
import BookChapterTree from '../components/BookChapterTree';
import { useMemo, useState } from 'react';

interface WordPageProps {
  books: Book[]; chapters: Chapter[];
  selectedBookId: number | null; selectedChapterId: number | null;
  onSelectBook: (id: number) => void; onSelectChapter: (id: number) => void;
  onCreateBook: () => void; onCreateChapter: () => void;
  onRenameBook: () => void; onDeleteBook: () => void;
  onRenameChapter: () => void; onDeleteChapter: () => void;
  words: Word[]; isAdminLoggedIn: boolean; filteredWords: Word[];
  loading: boolean; error: string; saving: boolean; deleting: boolean;
  search: string; setSearch: (value: string) => void;
  isManageMode: boolean; setIsManageMode: (value: boolean) => void;
  selectedWordIds: number[]; toggleSelectAll: () => void; toggleWordSelection: (id: number) => void;
  handleEditSelectedWord: () => void; handleDeleteSelectedWords: () => void; cancelManageMode: () => void;
  showAddForm: boolean; setShowAddForm: (value: boolean) => void;
  addMode: 'single' | 'bulk' | 'excel'; setAddMode: (mode: 'single' | 'bulk' | 'excel') => void;
  newWord: WordInput; setNewWord: (word: WordInput) => void; handleAddWord: () => void;
  bulkWords: WordInput[]; setBulkWords: (words: WordInput[] | ((prev: WordInput[]) => WordInput[])) => void;
  addBulkRow: () => void; removeBulkRow: (index: number) => void; handleBulkSave: () => void;
  selectedFile: File | null; setSelectedFile: (file: File | null) => void;
  excelPreview: ExcelWord[]; setExcelPreview: (words: ExcelWord[]) => void;
  excelLoading: boolean; excelSaving: boolean; handleExcelPreview: () => void; handleExcelSave: () => void;
  editingWordId: number | null; editWord: WordInput; setEditWord: (word: WordInput) => void;
  handleUpdateWord: () => void; setEditingWordId: (id: number | null) => void;
  selectedChapterIds: number[];
  expandedBookIds: number[];
  onToggleChapter: (id: number) => void;
  onToggleBookChapters: (bookId: number) => void;
  onToggleBookExpand: (bookId: number) => void;
}

function WordPage(props: WordPageProps) {
  const { books, chapters, selectedBookId, selectedChapterId,
    selectedChapterIds, expandedBookIds, onToggleChapter,
    onToggleBookChapters, onToggleBookExpand,
    onSelectBook, onSelectChapter,
    onCreateBook, onCreateChapter, onRenameBook, onDeleteBook, onRenameChapter, onDeleteChapter,
    words, isAdminLoggedIn, filteredWords, loading, error, saving, deleting, search, setSearch,
    isManageMode, setIsManageMode, selectedWordIds, toggleSelectAll, toggleWordSelection,
    handleEditSelectedWord, handleDeleteSelectedWords, cancelManageMode, showAddForm, setShowAddForm,
    addMode, setAddMode, newWord, setNewWord, handleAddWord, bulkWords, setBulkWords, addBulkRow,
    removeBulkRow, handleBulkSave, selectedFile, setSelectedFile, excelPreview, setExcelPreview,
    excelLoading, excelSaving, handleExcelPreview, handleExcelSave, editingWordId, editWord,
    setEditWord, handleUpdateWord, setEditingWordId } = props;
  const selectedBook = books.find(book => book.id === selectedBookId);
  const selectedChapter = chapters.find(chapter => chapter.id === selectedChapterId);

  const groupedBooks = useMemo(() => {
    const hasSearch = search.trim().length > 0;

    return books
      .map(book => {
        const bookChapters = chapters
          .filter(
            chapter =>
              chapter.bookId === book.id &&
              selectedChapterIds.includes(chapter.id)
          )
          .map(chapter => {
            const chapterWords = words.filter(
              word => word.chapterId === chapter.id
            );

            const chapterFilteredWords = filteredWords.filter(
              word => word.chapterId === chapter.id
            );

            return {
              chapter,
              words: chapterWords,
              filteredWords: chapterFilteredWords,
            };
          })
          .filter(
            group => !hasSearch || group.filteredWords.length > 0
          );

        return {
          book,
          chapters: bookChapters,
        };
      })
      .filter(group => group.chapters.length > 0);
  }, [
    books,
    chapters,
    selectedChapterIds,
    words,
    filteredWords,
    search,
  ]);


  const groupedWords = useMemo(() => {
    return chapters
      .filter(chapter => selectedChapterIds.includes(chapter.id))
      .map(chapter => {
        const chapterWords = words.filter(
          word => word.chapterId === chapter.id
        );

        const chapterFilteredWords = filteredWords.filter(
          word => word.chapterId === chapter.id
        );

        return {
          chapter,
          words: chapterWords,
          filteredWords: chapterFilteredWords,
        };
      })
      .filter(group => group.filteredWords.length > 0);
  }, [chapters, selectedChapterIds, words, filteredWords]);

  return (
    <section className="section">
      <div className="section-heading">
        <div><h3>내 단어장</h3><p>단어장을 만들고 챕터별로 단어를 관리하세요.</p></div>
        {isAdminLoggedIn && <div className="heading-actions">
          <button className="primary-button" onClick={onCreateBook}>+ 단어장 만들기</button>
          <button className="secondary-button" onClick={onCreateChapter} disabled={selectedBookId === null}>+ 챕터 추가</button>
        </div>}
      </div>


      <div className="word-workspace">
        <BookChapterTree
          books={books}
          chapters={chapters}
          selectedBookId={selectedBookId}
          selectedChapterId={selectedChapterId}
          selectedChapterIds={selectedChapterIds}
          expandedBookIds={expandedBookIds}
          onSelectBook={onSelectBook}
          onSelectChapter={onSelectChapter}
          onToggleChapter={onToggleChapter}
          onToggleBookChapters={onToggleBookChapters}
          onToggleBookExpand={onToggleBookExpand}
        />

        <div className="word-workspace-content">
          {isAdminLoggedIn && (
            <div className="collection-management">
              <div className="collection-management-info">
                <span>현재 단어장</span>
                <strong>{selectedBook?.title ?? '선택되지 않음'}</strong>
              </div>

              <div className="collection-management-actions">
                <button className="secondary-button" onClick={onRenameBook} disabled={!selectedBook}>
                  이름 수정
                </button>
                <button className="delete-button" onClick={onDeleteBook} disabled={!selectedBook}>
                  단어장 삭제
                </button>
              </div>

              <div className="collection-management-info chapter-management-info">
                <span>현재 챕터</span>
                <strong>{selectedChapter?.title ?? '선택되지 않음'}</strong>
              </div>

              <div className="collection-management-actions">
                <button className="secondary-button" onClick={onRenameChapter} disabled={!selectedChapter}>
                  이름 수정
                </button>
                <button className="delete-button" onClick={onDeleteChapter} disabled={!selectedChapter}>
                  챕터 삭제
                </button>
              </div>
            </div>
          )}

          {books.length === 0 ? (
            <div className="empty">
              아직 단어장이 없습니다. 먼저 단어장을 만들어 주세요.
            </div>
          ) : selectedChapterIds.length === 0 ? (
            <div className="empty">
              왼쪽에서 단어를 확인할 챕터를 선택해 주세요.
            </div>
          ) : (
            <>
              <div className="section-heading word-list-heading">
                <div>
                  <h3>선택한 챕터의 단어</h3>
                  <p>{selectedChapterIds.length}개 챕터의 단어를 표시합니다.</p>
                </div>

                <div className="heading-actions">
                  <SearchBar search={search} setSearch={setSearch} />

                  {isAdminLoggedIn && (
                    !isManageMode ? (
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
                          disabled={!selectedWordIds.length || deleting}
                        >
                          {deleting ? '삭제 중...' : '삭제'}
                        </button>
                        <button className="cancel-button" onClick={cancelManageMode}>
                          취소
                        </button>
                      </>
                    )
                  )}

                  {isAdminLoggedIn && !isManageMode && (
                    <button
                      className="primary-button"
                      onClick={() => setShowAddForm(true)}
                      disabled={selectedChapterId === null}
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

              {loading || error ? (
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
              ) : groupedWords.length > 0 ? (
                <div className="chapter-word-groups">
                  {groupedWords.map(group => (
                    <div className="chapter-word-group" key={group.chapter.id}>
                      <div className="chapter-word-heading">
                        <h4>{group.chapter.title}</h4>
                        <span>{group.filteredWords.length}개 단어</span>
                      </div>

                      <WordTable
                        words={group.words}
                        filteredWords={group.filteredWords}
                        loading={false}
                        error=""
                        isManageMode={isManageMode}
                        selectedWordIds={selectedWordIds}
                        toggleSelectAll={toggleSelectAll}
                        toggleWordSelection={toggleWordSelection}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty">
                  {words.length === 0
                    ? '등록된 단어가 없습니다.'
                    : '검색 결과가 없습니다.'}
                </div>
              )}

              <div className="table-footer">
                총 {filteredWords.length}개의 단어
              </div>
            </>
          )}
        </div>
      </div>

    </section>
  );
}
export default WordPage;