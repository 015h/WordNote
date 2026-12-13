import type { Word } from '../types/word';

interface WordTableProps {
  words: Word[];
  filteredWords: Word[];
  loading: boolean;
  error: string;
  isManageMode: boolean;
  selectedWordIds: number[];
  toggleSelectAll: (words: Word[]) => void;
  toggleWordSelection: (id: number) => void;
}

function WordTable({
  words,
  filteredWords,
  loading,
  error,
  isManageMode,
  selectedWordIds,
  toggleSelectAll,
  toggleWordSelection,
}: WordTableProps) {
  return (
    <div className="word-table-wrap">
      <table className="word-table">
        <thead>
          <tr>
            {isManageMode && (
              <th>
                <input
                  type="checkbox"
                  checked={
                    filteredWords.length > 0 &&
                    filteredWords.every((word) =>
                      selectedWordIds.includes(word.id)
                    )
                  }
                  onChange={() => toggleSelectAll(filteredWords)}
                />
              </th>
            )}
            <th>번호</th>
            <th>영어 단어</th>
            <th>한글 뜻</th>
            <th>예문</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={isManageMode ? 5 : 4} className="empty">
                단어 목록을 불러오는 중입니다...
              </td>
            </tr>
          ) : error ? (
            <tr>
              <td colSpan={isManageMode ? 5 : 4} className="empty">
                {error}
              </td>
            </tr>
          ) : filteredWords.length > 0 ? (
            filteredWords.map((word, index) => (
              <tr key={word.id}>
                {isManageMode && (
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedWordIds.includes(word.id)}
                      onChange={() => toggleWordSelection(word.id)}
                    />
                  </td>
                )}

                <td className="number">{index + 1}</td>
                <td className="english">{word.english}</td>
                <td>{word.korean}</td>
                <td className="example">
                  {word.example || '-'}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={isManageMode ? 5 : 4}
                className="empty"
              >
                {words.length === 0
                  ? '등록된 단어가 없습니다.'
                  : '검색 결과가 없습니다.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default WordTable;
