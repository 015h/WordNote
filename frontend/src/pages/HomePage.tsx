interface HomePageProps {
  wordCount: number;
}

function HomePage({ wordCount }: HomePageProps) {
  return (
    <>
      <section className="welcome">
        <div>
          <span className="eyebrow">MY LEARNING SPACE</span>
          <h2>나만의 영어 단어장을 만들어 보세요.</h2>
          <p>
            단어를 정리하고, 암기하고, 나만의 시험지를 만들어 보세요.
          </p>
        </div>
        <div className="welcome-icon">📚</div>
      </section>

      <section className="stats">
        <div className="stat-card">
          <div className="stat-icon blue">▤</div>
          <div>
            <span>등록된 단어장</span>
            <strong>1<span>개</span></strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">Aa</div>
          <div>
            <span>전체 단어 수</span>
            <strong>{wordCount}<span>개</span></strong>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">✎</div>
          <div>
            <span>오늘의 학습</span>
            <strong>0<span>개</span></strong>
          </div>
        </div>
      </section>
    </>
  );
}

export default HomePage;
