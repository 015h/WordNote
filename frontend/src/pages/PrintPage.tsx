import type { Word } from '../types/word';

interface PrintPageProps {
  words: Word[];
}

function PrintPage({ words }: PrintPageProps) {
  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h3>프린트용 단어장</h3>
          <p>
            등록된 단어를 확인하고 인쇄해 보세요.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => window.print()}
        >
          ▧ 인쇄하기
        </button>
      </div>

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
            {words.length > 0 ? (
              words.map((word, index) => (
                <tr key={word.id}>
                  <td>{index + 1}</td>
                  <td className="english">{word.english}</td>
                  <td>{word.korean}</td>
                  <td>{word.example || '-'}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="empty">
                  인쇄할 단어가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        총 {words.length}개의 단어
      </div>
    </section>
  );
}

export default PrintPage;
