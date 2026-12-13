import { useMemo, useState } from 'react';
import type { Book, Chapter, Word } from '../types/word';
interface TestPageProps {
  words: Word[]; books: Book[]; chapters: Chapter[];
  selectedBookId: number | null; selectedChapterId: number | null;
  onSelectBook: (id: number) => void; onSelectChapter: (id: number) => void;
}
function TestPage({ words, books, chapters, selectedBookId, selectedChapterId, onSelectBook, onSelectChapter }: TestPageProps) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [direction, setDirection] = useState<'english' | 'korean'>('english');
  const [shuffleKey, setShuffleKey] = useState(0);
  const questions = useMemo(() => {
    const list = [...words];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  }, [words, shuffleKey]);
  const current = questions[index];
  const restart = () => { setIndex(0); setShowAnswer(false); setShuffleKey(v => v + 1); setStarted(true); };
  return <section className="section">
    <div className="section-heading"><div><h3>랜덤 테스트</h3><p>단어장과 챕터를 선택해 해당 범위의 단어를 무작위로 테스트합니다.</p></div></div>
    <div className="book-selector-panel">
      <label>단어장</label>
      <select value={selectedBookId ?? ''} onChange={e => { onSelectBook(Number(e.target.value)); setStarted(false); }}>
        <option value="" disabled>단어장 선택</option>{books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
      </select>
      <label>챕터</label>
      <select value={selectedChapterId ?? ''} onChange={e => { onSelectChapter(Number(e.target.value)); setStarted(false); }} disabled={!chapters.length}>
        <option value="" disabled>챕터 선택</option>{chapters.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.order}. {chapter.title}</option>)}
      </select>
    </div>
    {!selectedChapterId ? <div className="empty">테스트할 챕터를 선택해 주세요.</div>
      : !words.length ? <div className="empty">선택한 챕터에 등록된 단어가 없습니다.</div>
      : !started ? <div className="test-start"><p>현재 선택된 범위: {words.length}개 단어</p>
        <div className="setting-row"><label>문제 유형</label><select value={direction} onChange={e => setDirection(e.target.value as 'english' | 'korean')}>
          <option value="english">영어를 보고 뜻 맞히기</option><option value="korean">뜻을 보고 영어 맞히기</option>
        </select></div><button className="primary-button" onClick={restart}>랜덤 테스트 시작</button></div>
      : current ? <div className="test-card"><div className="table-footer">{index + 1} / {questions.length}</div>
        <h2>{direction === 'english' ? current.english : current.korean}</h2>
        {showAnswer && <div className="test-answer">{direction === 'english' ? current.korean : current.english}</div>}
        {current.example && <p>{current.example}</p>}
        <div className="form-actions">{!showAnswer
          ? <button className="primary-button" onClick={() => setShowAnswer(true)}>정답 확인</button>
          : <button className="primary-button" onClick={() => { setIndex(v => v + 1); setShowAnswer(false); }}>다음 문제</button>}
          <button className="cancel-button" onClick={restart}>처음부터 다시</button></div>
      </div> : <div className="empty"><h3>테스트 완료!</h3><p>{questions.length}개 단어를 모두 확인했습니다.</p>
        <button className="primary-button" onClick={restart}>다시 테스트</button></div>}
  </section>;
}
export default TestPage;