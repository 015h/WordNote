import { useMemo, useState } from 'react';
import type { Word } from '../types/word';

interface PrintPageProps {
  words: Word[];
}

interface PrintQuestion {
  word: Word;
  showEnglish: boolean;
  showKorean: boolean;
}

function PrintPage({ words }: PrintPageProps) {

  // 시험 유형
  const [questionType, setQuestionType] = useState<
    'english-only' | 'korean-only' | 'random'
  >('english-only');

  // 출제 단어 개수
  const [questionCount, setQuestionCount] = useState(20);

  // 출제 순서
  const [questionOrder, setQuestionOrder] = useState<
    'original' | 'random'
  >('original');

  // 예문 표시 여부
  const [showExample, setShowExample] = useState(false);

  // 정답지 형식
  const [answerFormat, setAnswerFormat] = useState<
    'answer-only' | 'both'
  >('both');

  // 미리보기 종류
  const [previewType, setPreviewType] = useState<
    'question' | 'answer'
  >('question');

  // 시험지에 사용할 문제 목록 생성
  const questions = useMemo<PrintQuestion[]>(() => {
    // 원본 단어 배열을 복사
    let selectedWords = [...words];

    // 랜덤 순서 선택 시 단어 순서 섞기
    if (questionOrder === 'random') {
      for (let i = selectedWords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [selectedWords[i], selectedWords[j]] = [
          selectedWords[j],
          selectedWords[i],
        ];
      }
    }

    // 출제 개수만큼 선택
    selectedWords = selectedWords.slice(
      0,
      Math.min(questionCount, selectedWords.length)
    );

    // 각 단어의 빈칸 위치 결정
    return selectedWords.map((word) => {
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

      // 랜덤 빈칸
      const showEnglish = Math.random() < 0.5;

      return {
        word,
        showEnglish,
        showKorean: !showEnglish,
      };
    });
  }, [words, questionCount, questionOrder, questionType]);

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

      <div className="print-settings">
        <h3>시험지 설정</h3>

        <div className="setting-row">
          <label>출제 유형</label>
          <select
            value={questionType}
            onChange={(e) =>
              setQuestionType(
                e.target.value as
                'english-only' | 'korean-only' | 'random'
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
            onChange={(e) => setQuestionCount(Number(e.target.value))}
          >
            <option value={10}>10개</option>
            <option value={20}>20개</option>
            <option value={30}>30개</option>
            <option value={50}>50개</option>
            <option value={words.length}>전체 단어 ({words.length}개)</option>
          </select>
        </div>

        <div className="setting-row">
          <label>출제 순서</label>
          <select
            value={questionOrder}
            onChange={(e) =>
              setQuestionOrder(e.target.value as 'original' | 'random')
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
            onChange={(e) =>
              setAnswerFormat(e.target.value as 'answer-only' | 'both')
            }
          >
            <option value="answer-only">정답만 표시</option>
            <option value="both">영어 단어 + 한글 뜻 표시</option>
          </select>
        </div>

        <div className="setting-row">
          <label>
            <input
              type="checkbox"
              checked={showExample}
              onChange={(e) => setShowExample(e.target.checked)}
            />
            예문 표시
          </label>
        </div>

        <div className="setting-row">
          <label>미리보기</label>
          <div>
            <button
              type="button"
              className={previewType === 'question' ? 'primary-button' : 'cancel-button'}
              onClick={() => setPreviewType('question')}
            >
              시험지
            </button>

            <button
              type="button"
              className={previewType === 'answer' ? 'primary-button' : 'cancel-button'}
              onClick={() => setPreviewType('answer')}
            >
              정답지
            </button>
          </div>
        </div>
      </div>

      <div className="word-table-wrap print-area">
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
            {questions.length > 0 ? (
              questions.map((question, index) => (
                <tr key={question.word.id}>
                  <td>{index + 1}</td>

                  <td className="english">
                    {previewType === 'answer'
                      ? answerFormat === 'both' || !question.showEnglish
                        ? question.word.english
                        : ''
                      : question.showEnglish
                        ? question.word.english
                        : '________________'}
                  </td>

                  <td>
                    {previewType === 'answer'
                      ? answerFormat === 'both' || !question.showKorean
                        ? question.word.korean
                        : ''
                      : question.showKorean
                        ? question.word.korean
                        : '________________'}
                  </td>

                  {showExample && (
                    <td>{question.word.example || '-'}</td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={showExample ? 4 : 3} className="empty">
                  출제할 단어가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="table-footer">
        총 {questions.length}문제
      </div>
    </section>
  );
}

export default PrintPage;
