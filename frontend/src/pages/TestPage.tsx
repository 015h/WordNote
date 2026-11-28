import type { Word } from '../types/word';

interface TestPageProps {
  words: Word[];
}

function TestPage({ words }: TestPageProps) {
  return (
    <section className="section">
      <div className="section-heading">
        <div>
          <h3>랜덤 테스트</h3>
          <p>등록된 단어를 무작위 순서로 테스트해 보세요.</p>
        </div>
      </div>

      {words.length === 0 ? (
        <div className="empty">
          테스트할 단어가 없습니다. 먼저 단어를 추가해 주세요.
        </div>
      ) : (
        <div className="empty">
          총 {words.length}개의 단어가 테스트에 준비되어 있습니다.
          <p>아직 안 만듬. 랜덤 테스트 기능은 다음 단계에서 구현할거임.</p>
        </div>
      )}
    </section>
  );
}

export default TestPage;
