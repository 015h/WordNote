
import { useEffect, useRef, useState } from 'react';
import type { Book, Chapter } from '../types/word';

interface BookChapterTreeProps {
  books: Book[];
  chapters: Chapter[];
  selectedBookId: number | null;
  selectedChapterId: number | null;
  selectedChapterIds: number[];
  expandedBookIds: number[];
  onSelectBook: (id: number) => void;
  onSelectChapter: (id: number) => void;
  onToggleChapter: (id: number) => void;
  onToggleBookChapters: (bookId: number) => void;
  onToggleBookExpand: (bookId: number) => void;
}

interface BookCheckboxProps {
  checked: boolean;
  indeterminate: boolean;
  onChange: () => void;
}

function BookCheckbox({
  checked,
  indeterminate,
  onChange,
}: BookCheckboxProps) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (checkboxRef.current) {
      checkboxRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <input
      ref={checkboxRef}
      type="checkbox"
      checked={checked}
      onChange={onChange}
    />
  );
}

function BookChapterTree({
  books,
  chapters,
  selectedBookId,
  selectedChapterId,
  selectedChapterIds,
  expandedBookIds,
  onSelectBook,
  onSelectChapter,
  onToggleChapter,
  onToggleBookChapters,
  onToggleBookExpand,
}: BookChapterTreeProps) {
  const [search, setSearch] = useState('');

  const filteredBooks = books.filter(book =>
    book.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="book-tree-panel">
      <div className="book-tree-heading">
        <h3>단어장 목록</h3>
        <span>{selectedChapterIds.length}개 챕터 선택</span>
      </div>

      <input
        className="book-tree-search"
        type="text"
        placeholder="단어장 검색"
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <div className="book-tree-list">
        {filteredBooks.length === 0 ? (
          <div className="empty">검색 결과가 없습니다.</div>
        ) : (
          filteredBooks.map(book => {
            const bookChapters = chapters.filter(
              chapter => chapter.bookId === book.id
            );

            const selectedCount = bookChapters.filter(chapter =>
              selectedChapterIds.includes(chapter.id)
            ).length;

            const allSelected =
              bookChapters.length > 0 &&
              selectedCount === bookChapters.length;

            const indeterminate =
              selectedCount > 0 &&
              selectedCount < bookChapters.length;

            const expanded = expandedBookIds.includes(book.id);

            return (
              <div className="book-tree-item" key={book.id}>
                <div className="book-tree-book">
                  <button
                    type="button"
                    className="book-tree-expand"
                    onClick={() => onToggleBookExpand(book.id)}
                    aria-label={expanded ? '단어장 접기' : '단어장 펼치기'}
                  >
                    {expanded ? '▾' : '▸'}
                  </button>

                  <BookCheckbox
                    checked={allSelected}
                    indeterminate={indeterminate}
                    onChange={() => onToggleBookChapters(book.id)}
                  />

                  <button
                    type="button"
                    className={`book-tree-name ${
                      selectedBookId === book.id ? 'active' : ''
                    }`}
                    onClick={() => onSelectBook(book.id)}
                  >
                    {book.title}
                  </button>

                  <span className="book-tree-count">
                    {selectedCount}/{bookChapters.length}
                  </span>
                </div>

                {expanded && (
                  <div className="book-tree-chapters">
                    {bookChapters.length === 0 ? (
                      <div className="book-tree-empty">
                        챕터가 없습니다.
                      </div>
                    ) : (
                      bookChapters.map(chapter => (
                        <div
                          className="book-tree-chapter"
                          key={chapter.id}
                        >
                          <input
                            type="checkbox"
                            checked={selectedChapterIds.includes(chapter.id)}
                            onChange={() => onToggleChapter(chapter.id)}
                          />

                          <button
                            type="button"
                            className={`book-tree-name ${
                              selectedChapterId === chapter.id ? 'active' : ''
                            }`}
                            onClick={() => onSelectChapter(chapter.id)}
                          >
                            {chapter.title}
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default BookChapterTree;
