
import { useMemo, useState } from 'react';
import type { Book, Chapter, Word } from '../types/word';

interface PrintPageProps {
  words: Word[];
  books: Book[];
  chapters: Chapter[];
  selectedChapterIds: number[];
  onToggleChapter: (chapterId: number) => void;
  onToggleBookChapters: (bookId: number) => void;
}

interface PrintQuestion {
  word: Word;
  showEnglish: boolean;
  showKorean: boolean;
}

function PrintPage({
  words,
  books,
  chapters,
  selectedChapterIds,
  onToggleChapter,
  onToggleBookChapters,
}: PrintPageProps) {
  const [questionType, setQuestionType] = useState<
    'english-only' | 'korean-only' | 'random'
  >('english-only');

  const [questionCount, setQuestionCount] = useState(20);

  const [questionOrder, setQuestionOrder] = useState<
    'original' | 'random'
  >('original');

  const [showExample, setShowExample] = useState(false);

  const [answerFormat, setAnswerFormat] = useState<
    'answer-only' | 'both'
  >('both');

  const [previewType, setPreviewType] = useState<
    'question' | 'answer'
  >('question');

  const [collapsedBookIds, setCollapsedBookIds] = useState<number[]>([]);

  // 책별 챕터 접기 / 펼치기
  const toggleBookExpand = (bookId: number) => {
    setCollapsedBookIds(prev =>
      prev.includes(bookId)
        ? prev.filter(id => id !== bookId)
        : [...prev, bookId]
    );
  };

  // 단어장 전체 선택 여부
  const isBookFullySelected = (bookId: number) => {
    const bookChapterIds = chapters
      .filter(chapter => chapter.bookId === bookId)
      .map(chapter => chapter.id);

    return (
      bookChapterIds.length > 0 &&
      bookChapterIds.every(id => selectedChapterIds.includes(id))
    );
  };

  // 전체 선택 단어를 대상으로 문제 생성
  const questions = useMemo<PrintQuestion[]>(() => {
    let selectedWords = [...words];

    if (questionOrder === 'random') {
      for (let i = selectedWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [selectedWords[i], selectedWords[j]] = [
          selectedWords[j],
          selectedWords[i],
        ];
      }
    }

    selectedWords = selectedWords.slice(
      0,
      Math.min(questionCount, selectedWords.length)
    );

    return selectedWords.map(word => {
      if (questionType === 'english-only') {
        return {
          word,
          showEnglish: true,
          showKorean: false,
        };
      }

      if (questionType === 'korean-only') {
        return {
          word,
          showEnglish: false,
          showKorean: true,
        };
      }

      const showEnglish = Math.random() < 0.5;

      return {
        word,
        showEnglish,
        showKorean: !showEnglish,
      };
    });
  }, [words, questionCount, questionOrder, questionType]);

  // 단어장 → 챕터 순서로 문제 그룹화
  const groupedBooks = useMemo(() => {
    return books
      .map(book => {
        const bookChapters = chapters
          .filter(
            chapter =>
              chapter.bookId === book.id &&
              selectedChapterIds.includes(chapter.id)
          )
          .map(chapter => ({
            chapter,
            questions: questions.filter(
              question => question.word.chapterId === chapter.id
            ),
          }));

        return {
          book,
          chapters: bookChapters,
        };
      })
      .filter(group => group.chapters.length > 0);
  }, [books, chapters, selectedChapterIds, questions]);

  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h3>프린트용 단어장</h3>
          <p>여러 단어장과 챕터를 선택해 시험지와 정답지를 만드세요.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => window.print()}
          disabled={selectedChapterIds.length === 0}
        >
          ▧ 인쇄하기
        </button>
      </div>

      {/* 챕터 선택 + 시험지 설정 */}
      <div className="print-controls-layout">

        {/* 단어장 및 챕터 선택 */}
        <div className="print-page-selection">
          <div className="print-panel-heading">
            <h3>인쇄할 챕터 선택</h3>
            <span>{selectedChapterIds.length}개 선택</span>
          </div>

          {books.length === 0 ? (
            <div className="empty">등록된 단어장이 없습니다.</div>
          ) : (
            <div className="print-book-list">
              {books.map(book => {
                const bookChapters = chapters.filter(
                  chapter => chapter.bookId === book.id
                );

                if (bookChapters.length === 0) return null;

                const isExpanded = !collapsedBookIds.includes(book.id);

                return (
                  <div key={book.id} className="print-book-selection">
                    <div className="print-book-header">
                      <button
                        type="button"
                        className={`print-expand-button ${
                          isExpanded ? 'expanded' : ''
                        }`}
                        onClick={() => toggleBookExpand(book.id)}
                        aria-label={
                          isExpanded ? '챕터 접기' : '챕터 펼치기'
                        }
                      >
                        ›
                      </button>

                      <label>
                        <input
                          type="checkbox"
                          checked={isBookFullySelected(book.id)}
                          onChange={() => onToggleBookChapters(book.id)}
                        />
                        <strong>{book.title}</strong>
                      </label>

                      <span className="print-book-count">
                        {bookChapters.filter(chapter =>
                          selectedChapterIds.includes(chapter.id)
                        ).length}/{bookChapters.length}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="print-chapter-selection">
                        {bookChapters.map(chapter => (
                          <label key={chapter.id}>
                            <input
                              type="checkbox"
                              checked={selectedChapterIds.includes(chapter.id)}
                              onChange={() => onToggleChapter(chapter.id)}
                            />
                            {chapter.title}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 시험지 설정 */}
        <div className="print-settings">
          <h3>시험지 설정</h3>

          <div className="setting-row">
            <label>출제 유형</label>
            <select
              value={questionType}
              onChange={e =>
                setQuestionType(
                  e.target.value as
                    | 'english-only'
                    | 'korean-only'
                    | 'random'
                )
              }
            >
              <option value="english-only">영어만 표시</option>
              <option value="korean-only">한글만 표시</option>
              <option value="random">랜덤 빈칸</option>
            </select>
          </div>

          <div className="setting-row">
            <label>출제 개수</label>
            <select
              value={questionCount}
              onChange={e =>
                setQuestionCount(Number(e.target.value))
              }
            >
              <option value={10}>10개</option>
              <option value={20}>20개</option>
              <option value={30}>30개</option>
              <option value={50}>50개</option>
              <option value={words.length}>
                전체 단어 ({words.length}개)
              </option>
            </select>
          </div>

          <div className="setting-row">
            <label>출제 순서</label>
            <select
              value={questionOrder}
              onChange={e =>
                setQuestionOrder(
                  e.target.value as 'original' | 'random'
                )
              }
            >
              <option value="original">등록 순서</option>
              <option value="random">랜덤 순서</option>
            </select>
          </div>

          <div className="setting-row">
            <label>정답지 형식</label>
            <select
              value={answerFormat}
              onChange={e =>
                setAnswerFormat(
                  e.target.value as 'answer-only' | 'both'
                )
              }
            >
              <option value="answer-only">정답만 표시</option>
              <option value="both">영어 단어 + 한글 뜻 표시</option>
            </select>
          </div>

          <div className="setting-row">
            <label className="print-checkbox-label">
              <input
                type="checkbox"
                checked={showExample}
                onChange={e => setShowExample(e.target.checked)}
              />
              예문 표시
            </label>
          </div>

          <div className="setting-row">
            <label>미리보기</label>
            <div className="print-preview-buttons">
              <button
                type="button"
                className={
                  previewType === 'question'
                    ? 'primary-button'
                    : 'cancel-button'
                }
                onClick={() => setPreviewType('question')}
              >
                시험지
              </button>

              <button
                type="button"
                className={
                  previewType === 'answer'
                    ? 'primary-button'
                    : 'cancel-button'
                }
                onClick={() => setPreviewType('answer')}
              >
                정답지
              </button>
            </div>
          </div>
        </div>
      </div>

      {selectedChapterIds.length === 0 ? (
        <div className="empty">
          인쇄할 챕터를 선택해 주세요.
        </div>
      ) : (
        <>
          {/* 단어장별 출력 영역 */}
          <div className="print-area">
            {groupedBooks.map(bookGroup => (
              <div
                key={bookGroup.book.id}
                className="print-book-group"
              >
                <h2>{bookGroup.book.title}</h2>

                {bookGroup.chapters.map(group => (
                  <div
                    key={group.chapter.id}
                    className="print-chapter-group"
                  >
                    <h3>{group.chapter.title}</h3>

                    <div className="word-table-wrap">
                      <table className="word-table">
                        <thead>
                          <tr>
                            <th>번호</th>
                            <th>영어</th>
                            <th>한글</th>
                            {showExample && <th>예문</th>}
                          </tr>
                        </thead>

                        <tbody>
                          {group.questions.length > 0 ? (
                            group.questions.map((question, index) => (
                              <tr key={question.word.id}>
                                <td>{index + 1}</td>

                                <td className="english">
                                  {previewType === 'answer'
                                    ? (
                                        answerFormat === 'both' ||
                                        !question.showEnglish
                                      )
                                      ? question.word.english
                                      : ''
                                    : question.showEnglish
                                      ? question.word.english
                                      : '________________'}
                                </td>

                                <td>
                                  {previewType === 'answer'
                                    ? (
                                        answerFormat === 'both' ||
                                        !question.showKorean
                                      )
                                      ? question.word.korean
                                      : ''
                                    : question.showKorean
                                      ? question.word.korean
                                      : '________________'}
                                </td>

                                {showExample && (
                                  <td>
                                    {question.word.example || '-'}
                                  </td>
                                )}
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td
                                colSpan={showExample ? 4 : 3}
                                className="empty"
                              >
                                출제할 단어가 없습니다.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>

                    <div className="table-footer">
                      {group.questions.length}문제
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="table-footer">
            전체 {questions.length}문제
          </div>
        </>
      )}
    </section>
  );
}

export default PrintPage;
