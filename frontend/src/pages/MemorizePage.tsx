import type { Word } from '../types/word';

interface MemorizePageProps {
  words: Word[];
}

function MemorizePage({ words }: MemorizePageProps) {
  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h3>단어 암기</h3>
          <p>등록된 단어를 보며 영어와 한글 뜻을 학습해 보세요.</p>
        </div>
      </div>

      {words.length === 0 ? (
        <div className="empty">
          등록된 단어가 없습니다. 먼저 단어를 추가해 주세요.
        </div>
      ) : (
        <div className="word-table-wrap">
          <table className="word-table">
            <thead>
              <tr>
                <th>번호</th>
                <th>영어 단어</th>
                <th>한글 뜻</th>
                <th>예문</th>
              </tr>
            </thead>

            <tbody>
              {words.map((word, index) => (
                <tr key={word.id}>
                  <td>{index + 1}</td>
                  <td className="english">{word.english}</td>
                  <td>{word.korean}</td>
                  <td>{word.example || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="table-footer">
        총 {words.length}개의 단어
      </div>
    </section>
  );
}

export default MemorizePage;
