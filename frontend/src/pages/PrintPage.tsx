import { useMemo, useState } from 'react';
import type { Book, Chapter, Word } from '../types/word';

interface PrintPageProps {
  words: Word[]; books: Book[]; chapters: Chapter[];
  selectedBookId: number | null; selectedChapterId: number | null;
  onSelectBook: (id: number) => void; onSelectChapter: (id: number) => void;
}
interface PrintQuestion { word: Word; showEnglish: boolean; showKorean: boolean; }

function PrintPage({ words, books, chapters, selectedBookId, selectedChapterId, onSelectBook, onSelectChapter }: PrintPageProps) {
  const [questionType, setQuestionType] = useState<'english-only' | 'korean-only' | 'random'>('english-only');
  const [questionCount, setQuestionCount] = useState(20);
  const [questionOrder, setQuestionOrder] = useState<'original' | 'random'>('original');
  const [showExample, setShowExample] = useState(false);
  const [answerFormat, setAnswerFormat] = useState<'answer-only' | 'both'>('both');
  const [previewType, setPreviewType] = useState<'question' | 'answer'>('question');

  const questions = useMemo<PrintQuestion[]>(() => {
    let selectedWords = [...words];
    if (questionOrder === 'random') {
      for (let i = selectedWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [selectedWords[i], selectedWords[j]] = [selectedWords[j], selectedWords[i]];
      }
    }
    selectedWords = selectedWords.slice(0, Math.min(questionCount, selectedWords.length));
    return selectedWords.map(word => {
      if (questionType === 'english-only') return { word, showEnglish: true, showKorean: false };
      if (questionType === 'korean-only') return { word, showEnglish: false, showKorean: true };
      const showEnglish = Math.random() < 0.5;
      return { word, showEnglish, showKorean: !showEnglish };
    });
  }, [words, questionCount, questionOrder, questionType]);

  return <section className="section">
    <div className="section-heading"><div><h3>프린트용 단어장</h3><p>단어장과 챕터를 선택해 시험지와 정답지를 만드세요.</p></div>
      <button className="primary-button" onClick={() => window.print()}>▧ 인쇄하기</button></div>
    <div className="book-selector-panel">
      <label>단어장</label>
      <select value={selectedBookId ?? ''} onChange={e => onSelectBook(Number(e.target.value))}>
        <option value="" disabled>단어장 선택</option>
        {books.map(book => <option key={book.id} value={book.id}>{book.title}</option>)}
      </select>
      <label>챕터</label>
      <select value={selectedChapterId ?? ''} onChange={e => onSelectChapter(Number(e.target.value))} disabled={!chapters.length}>
        <option value="" disabled>챕터 선택</option>
        {chapters.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.order}. {chapter.title}</option>)}
      </select>
    </div>
    {!selectedChapterId ? <div className="empty">인쇄할 챕터를 선택해 주세요.</div> : <>
      <div className="print-settings">
        <h3>시험지 설정</h3>
        <div className="setting-row"><label>출제 유형</label><select value={questionType} onChange={e => setQuestionType(e.target.value as 'english-only' | 'korean-only' | 'random')}>
          <option value="english-only">영어만 표시</option><option value="korean-only">한글만 표시</option><option value="random">랜덤 빈칸</option>
        </select></div>
        <div className="setting-row"><label>출제 개수</label><select value={questionCount} onChange={e => setQuestionCount(Number(e.target.value))}>
          <option value={10}>10개</option><option value={20}>20개</option><option value={30}>30개</option><option value={50}>50개</option>
          <option value={words.length}>전체 단어 ({words.length}개)</option>
        </select></div>
        <div className="setting-row"><label>출제 순서</label><select value={questionOrder} onChange={e => setQuestionOrder(e.target.value as 'original' | 'random')}>
          <option value="original">등록 순서</option><option value="random">랜덤 순서</option>
        </select></div>
        <div className="setting-row"><label>정답지 형식</label><select value={answerFormat} onChange={e => setAnswerFormat(e.target.value as 'answer-only' | 'both')}>
          <option value="answer-only">정답만 표시</option><option value="both">영어 단어 + 한글 뜻 표시</option>
        </select></div>
        <div className="setting-row"><label><input type="checkbox" checked={showExample} onChange={e => setShowExample(e.target.checked)} /> 예문 표시</label></div>
        <div className="setting-row"><label>미리보기</label><div>
          <button type="button" className={previewType === 'question' ? 'primary-button' : 'cancel-button'} onClick={() => setPreviewType('question')}>시험지</button>
          <button type="button" className={previewType === 'answer' ? 'primary-button' : 'cancel-button'} onClick={() => setPreviewType('answer')}>정답지</button>
        </div></div>
      </div>
      <div className="word-table-wrap print-area"><table className="word-table"><thead><tr><th>번호</th><th>영어</th><th>한글</th>{showExample && <th>예문</th>}</tr></thead>
        <tbody>{questions.length ? questions.map((question, index) => <tr key={question.word.id}>
          <td>{index + 1}</td>
          <td className="english">{previewType === 'answer' ? (answerFormat === 'both' || !question.showEnglish ? question.word.english : '') : question.showEnglish ? question.word.english : '________________'}</td>
          <td>{previewType === 'answer' ? (answerFormat === 'both' || !question.showKorean ? question.word.korean : '') : question.showKorean ? question.word.korean : '________________'}</td>
          {showExample && <td>{question.word.example || '-'}</td>}
        </tr>) : <tr><td colSpan={showExample ? 4 : 3} className="empty">출제할 단어가 없습니다.</td></tr>}</tbody>
      </table></div>
      <div className="table-footer">총 {questions.length}문제</div>
    </>}
  </section>;
}
export default PrintPage;