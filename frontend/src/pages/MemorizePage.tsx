import type { Book, Chapter, Word } from '../types/word';

interface Props {
  words: Word[]; books: Book[]; chapters: Chapter[];
  selectedBookId: number | null; selectedChapterId: number | null;
  onSelectBook: (id: number) => void; onSelectChapter: (id: number) => void;
}
function MemorizePage({ words, books, chapters, selectedBookId, selectedChapterId, onSelectBook, onSelectChapter }: Props) {
  return <section className="section">
    <div className="section-heading"><div><h3>단어 암기</h3><p>단어장과 챕터를 선택해 해당 범위의 단어를 학습하세요.</p></div></div>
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
    {!selectedChapterId ? <div className="empty">학습할 챕터를 선택해 주세요.</div> : words.length === 0
      ? <div className="empty">선택한 챕터에 등록된 단어가 없습니다.</div>
      : <div className="word-table-wrap"><table className="word-table"><thead><tr><th>번호</th><th>영어 단어</th><th>한글 뜻</th><th>예문</th></tr></thead>
        <tbody>{words.map((word, index) => <tr key={word.id}><td>{index + 1}</td><td className="english">{word.english}</td><td>{word.korean}</td><td>{word.example || '-'}</td></tr>)}</tbody></table></div>}
    <div className="table-footer">총 {words.length}개의 단어</div>
  </section>;
}
export default MemorizePage;