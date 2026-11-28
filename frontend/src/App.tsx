
import { useEffect, useMemo, useState } from 'react';
import './App.css';

type Word = {
  id: number;
  english: string;
  korean: string;
  example: string | null;
};

type WordInput = {
  english: string;
  korean: string;
  example: string;
};

type ExcelWord = {
  english: string;
  korean: string;
  example: string;
};

const menus = [
  { id: 'home', icon: '⌂', label: '대시보드' },
  { id: 'books', icon: '▤', label: '내 단어장' },
  { id: 'memorize', icon: '◉', label: '단어 암기' },
  { id: 'test', icon: '✎', label: '랜덤 테스트' },
  { id: 'print', icon: '▧', label: '프린트 단어장' },
];

function App() {
  const [activeMenu, setActiveMenu] = useState('home');
  const [search, setSearch] = useState('');
  const [words, setWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newWord, setNewWord] = useState({
    english: '',
    korean: '',
    example: '',
  });

  const [saving, setSaving] = useState(false);

  // 단어 관리 모드
  const [isManageMode, setIsManageMode] = useState(false);
  const [selectedWordIds, setSelectedWordIds] = useState<number[]>([]);

  // 단어 수정
  const [editingWordId, setEditingWordId] = useState<number | null>(null);
  const [editWord, setEditWord] = useState({
    english: '',
    korean: '',
    example: '',
  });

  // 단어 삭제
  const [deleting, setDeleting] = useState(false);

  // 여러 단어 직접 입력 관리
  const [bulkWords, setBulkWords] = useState<WordInput[]>([
    { english: '', korean: '', example: '' },
    { english: '', korean: '', example: '' },
  ]);

  // 엑셀 업로드 및 미리보기 관리
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [excelPreview, setExcelPreview] = useState<ExcelWord[]>([]);
  const [excelLoading, setExcelLoading] = useState(false);
  const [excelSaving, setExcelSaving] = useState(false);

  // 등록 화면 선택
  const [addMode, setAddMode] = useState<'single' | 'bulk' | 'excel'>('single');

  // 백엔드에서 실제 단어 목록 가져오기
  useEffect(() => {
    const fetchWords = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('http://localhost:8080/api/words');

        if (!response.ok) {
          throw new Error('단어 목록을 불러오지 못했습니다.');
        }

        const data: Word[] = await response.json();
        setWords(data);
      } catch (err) {
        console.error(err);
        setError(
          '서버와 연결할 수 없습니다. 백엔드 실행 상태를 확인해 주세요.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWords();
  }, []);

  const handleAddWord = async () => {
    if (!newWord.english.trim() || !newWord.korean.trim()) {
      alert('영어 단어와 한글 뜻을 입력해 주세요.');
      return;
    }

    try {
      setSaving(true);

      const response = await fetch('http://localhost:8080/api/words', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newWord),
      });

      if (!response.ok) {
        throw new Error('단어 저장에 실패했습니다.');
      }

      const savedWord: Word = await response.json();

      setWords((prevWords) => [...prevWords, savedWord]);

      setNewWord({
        english: '',
        korean: '',
        example: '',
      });

      setShowAddForm(false);
      alert('단어가 저장되었습니다.');
    } catch (err) {
      console.error(err);
      alert('단어 저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 단어 수정
  const handleUpdateWord = async () => {
    if (!editWord.english.trim() || !editWord.korean.trim()) {
      alert('영어 단어와 한글 뜻을 입력해 주세요.');
      return;
    }

    if (editingWordId === null) return;

    try {
      setSaving(true);

      const response = await fetch(
        `http://localhost:8080/api/words/${editingWordId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            english: editWord.english.trim(),
            korean: editWord.korean.trim(),
            example: editWord.example.trim(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error('단어 수정에 실패했습니다.');
      }

      const updatedWord: Word = await response.json();

      setWords((prev) =>
        prev.map((word) =>
          word.id === editingWordId ? updatedWord : word
        )
      );

      setEditingWordId(null);
      alert('단어가 수정되었습니다.');
    } catch (err) {
      console.error(err);
      alert('단어 수정 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 수정할 단어 선택
  const startEditingWord = (word: Word) => {
    setEditingWordId(word.id);

    setEditWord({
      english: word.english,
      korean: word.korean,
      example: word.example || '',
    });
  };

  // 단어 선택 및 관리
  const toggleWordSelection = (id: number) => {
    setSelectedWordIds((prev) =>
      prev.includes(id)
        ? prev.filter((wordId) => wordId !== id)
        : [...prev, id]
    );
  };

  // 전체 단어 선택 및 해제
  const toggleSelectAll = () => {
    const visibleIds = filteredWords.map((word) => word.id);

    const allSelected = visibleIds.every((id) =>
      selectedWordIds.includes(id)
    );

    if (allSelected) {
      setSelectedWordIds((prev) =>
        prev.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedWordIds((prev) =>
        [...new Set([...prev, ...visibleIds])]
      );
    }
  };

  // 관리 모드 종료
  const cancelManageMode = () => {
    setIsManageMode(false);
    setSelectedWordIds([]);
    setEditingWordId(null);
  };

  // 선택한 단어 삭제
  const handleDeleteSelectedWords = async () => {
    if (selectedWordIds.length === 0) {
      alert('삭제할 단어를 선택해 주세요.');
      return;
    }

    const confirmed = window.confirm(
      `선택한 ${selectedWordIds.length}개의 단어를 삭제하시겠습니까?`
    );

    if (!confirmed) return;

    try {
      setDeleting(true);

      const results = await Promise.all(
        selectedWordIds.map((id) =>
          fetch(`http://localhost:8080/api/words/${id}`, {
            method: 'DELETE',
          })
        )
      );

      if (results.some((response) => !response.ok)) {
        throw new Error('일부 단어 삭제에 실패했습니다.');
      }

      setWords((prev) =>
        prev.filter((word) => !selectedWordIds.includes(word.id))
      );

      alert('선택한 단어가 삭제되었습니다.');
      cancelManageMode();
    } catch (err) {
      console.error(err);
      alert('단어 삭제 중 오류가 발생했습니다.');
    } finally {
      setDeleting(false);
    }
  };

  // 선택한 단어 수정
  const handleEditSelectedWord = () => {
  if (selectedWordIds.length !== 1) {
    alert('수정할 단어를 하나만 선택해 주세요.');
    return;
  }

  const word = words.find(
    (item) => item.id === selectedWordIds[0]
  );

  if (!word) return;

  startEditingWord(word);

  setIsManageMode(false);
  setSelectedWordIds([]);
};

  // 여러 단어 입력 행 추가
  const addBulkRow = () => {
    setBulkWords((prev) => [
      ...prev,
      { english: '', korean: '', example: '' },
    ]);
  };

  // 여러 단어 입력 행 삭제
  const removeBulkRow = (index: number) => {
    setBulkWords((prev) => prev.filter((_, i) => i !== index));
  };

  // 여러 단어 일괄 저장
  const handleBulkSave = async () => {
    const validWords = bulkWords.filter(
      (word) => word.english.trim() && word.korean.trim()
    );

    if (validWords.length === 0) {
      alert('영어 단어와 한글 뜻을 입력해 주세요.');
      return;
    }

    if (validWords.length !== bulkWords.length) {
      alert('영어 단어와 한글 뜻이 빠진 행이 있습니다.');
      return;
    }

    try {
      setSaving(true);

      const response = await fetch('http://localhost:8080/api/words/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          validWords.map((word) => ({
            english: word.english.trim(),
            korean: word.korean.trim(),
            example: word.example.trim(),
          }))
        ),
      });

      if (!response.ok) {
        throw new Error('단어 일괄 저장에 실패했습니다.');
      }

      const savedWords: Word[] = await response.json();

      setWords((prev) => [...prev, ...savedWords]);
      setBulkWords([
        { english: '', korean: '', example: '' },
        { english: '', korean: '', example: '' },
      ]);

      setShowAddForm(false);
      alert(`${savedWords.length}개의 단어가 저장되었습니다.`);
    } catch (err) {
      console.error(err);
      alert('단어 일괄 저장 중 오류가 발생했습니다.');
    } finally {
      setSaving(false);
    }
  };

  // 엑셀 파일 선택 및 미리보기 요청
  const handleExcelPreview = async () => {
    if (!selectedFile) {
      alert('엑셀 파일을 선택해 주세요.');
      return;
    }

    try {
      setExcelLoading(true);
      setExcelPreview([]);

      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(
        'http://localhost:8080/api/files/excel/preview',
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error('엑셀 파일을 읽지 못했습니다.');
      }

      const data: ExcelWord[] = await response.json();

      if (data.length === 0) {
        throw new Error('등록할 수 있는 단어가 없습니다.');
      }

      setExcelPreview(data);
    } catch (err) {
      console.error(err);
      alert(
        err instanceof Error
          ? err.message
          : '엑셀 미리보기 중 오류가 발생했습니다.'
      );
    } finally {
      setExcelLoading(false);
    }
  };

  // 미리보기한 엑셀 단어를 일괄 저장
  const handleExcelSave = async () => {
    if (excelPreview.length === 0) {
      alert('저장할 단어가 없습니다.');
      return;
    }

    try {
      setExcelSaving(true);

      const response = await fetch('http://localhost:8080/api/words/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(excelPreview),
      });

      if (!response.ok) {
        throw new Error('엑셀 단어 저장에 실패했습니다.');
      }

      const savedWords: Word[] = await response.json();

      setWords((prev) => [...prev, ...savedWords]);
      setExcelPreview([]);
      setSelectedFile(null);

      setShowAddForm(false);
      alert(`${savedWords.length}개의 단어가 저장되었습니다.`);
    } catch (err) {
      console.error(err);
      alert('엑셀 단어 저장 중 오류가 발생했습니다.');
    } finally {
      setExcelSaving(false);
    }
  };

  const filteredWords = useMemo(() => {
    return words.filter(
      (word) =>
        word.english.toLowerCase().includes(search.toLowerCase()) ||
        word.korean.includes(search)
    );
  }, [words, search]);

  const activeLabel = menus.find(
    (menu) => menu.id === activeMenu
  )?.label;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">W</div>
          <div>
            <h1>WordNote</h1>
            <span>ENGLISH VOCABULARY</span>
          </div>
        </div>

        <div className="menu-title">MENU</div>

        <nav className="navigation">
          {menus.map((menu) => (
            <button
              key={menu.id}
              className={`nav-item ${activeMenu === menu.id ? 'active' : ''
                }`}
              onClick={() => setActiveMenu(menu.id)}
            >
              <span className="nav-icon">{menu.icon}</span>
              {menu.label}
              {menu.id === 'print' && (
                <span className="new-label">NEW</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon">?</div>
            <strong>WordNote 이용 안내</strong>
            <p>단어를 효율적으로 암기하고 관리해 보세요.</p>
          </div>
          <div className="version">WordNote v1.0</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            WordNote / {activeLabel}
          </div>
          <div className="topbar-right">
            <span className="user-avatar">U</span>
            <span>방문자</span>
          </div>
        </header>

        <div className="content">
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
                <strong>{words.length}<span>개</span></strong>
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

          <section className="section">
            <div className="section-heading">
              <div>
                <h3>
                  {activeMenu === 'print'
                    ? '프린트용 단어장'
                    : '단어 목록'}
                </h3>
                <p>
                  {activeMenu === 'print'
                    ? '단어장을 선택하고 시험지를 만들어 보세요.'
                    : '등록된 영어 단어와 뜻을 확인할 수 있습니다.'}
                </p>
              </div>

              <div className="heading-actions">
                <div className="search-box">
                  <span>⌕</span>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="단어 검색..."
                  />
                </div>

                {!isManageMode ? (
                  <button
                    className="cancel-button"
                    onClick={() => setIsManageMode(true)}
                  >
                    관리
                  </button>
                ) : (
                  <>
                    <button
                      className="primary-button"
                      onClick={handleEditSelectedWord}
                      disabled={selectedWordIds.length !== 1}
                    >
                      수정
                    </button>

                    <button
                      className="delete-button"
                      onClick={handleDeleteSelectedWords}
                      disabled={selectedWordIds.length === 0 || deleting}
                    >
                      {deleting ? '삭제 중...' : '삭제'}
                    </button>

                    <button
                      className="cancel-button"
                      onClick={cancelManageMode}
                    >
                      취소
                    </button>
                  </>
                )}

                {!isManageMode && (
                  <button
                    className="기존-버튼의-className"
                    onClick={() => setShowAddForm(true)}
                  >
                    + 단어 추가
                  </button>
                )}

                {activeMenu === 'print' && (
                  <button
                    className="primary-button"
                    onClick={() => window.print()}
                  >
                    ▧ 인쇄하기
                  </button>
                )}
              </div>
            </div>

            {showAddForm && (
              <div className="add-word-form registration-panel">
                <div className="registration-heading">
                  <h3>단어 등록</h3>
                  <button
                    className="cancel-button"
                    onClick={() => setShowAddForm(false)}
                  >
                    닫기
                  </button>
                </div>

                <div className="registration-tabs">
                  <button
                    className={addMode === 'single' ? 'selected' : ''}
                    onClick={() => setAddMode('single')}
                  >
                    개별 추가
                  </button>

                  <button
                    className={addMode === 'bulk' ? 'selected' : ''}
                    onClick={() => setAddMode('bulk')}
                  >
                    여러 단어 입력
                  </button>

                  <button
                    className={addMode === 'excel' ? 'selected' : ''}
                    onClick={() => setAddMode('excel')}
                  >
                    엑셀 등록
                  </button>
                </div>

                {addMode === 'single' && (
                  <div className="registration-content">
                    <h4>새 단어 등록</h4>

                    <input
                      type="text"
                      placeholder="영어 단어"
                      value={newWord.english}
                      onChange={(e) =>
                        setNewWord({ ...newWord, english: e.target.value })
                      }
                    />

                    <input
                      type="text"
                      placeholder="한글 뜻"
                      value={newWord.korean}
                      onChange={(e) =>
                        setNewWord({ ...newWord, korean: e.target.value })
                      }
                    />

                    <input
                      type="text"
                      placeholder="예문 (선택 사항)"
                      value={newWord.example}
                      onChange={(e) =>
                        setNewWord({ ...newWord, example: e.target.value })
                      }
                    />

                    <div className="form-actions">
                      <button
                        className="primary-button"
                        onClick={handleAddWord}
                        disabled={saving}
                      >
                        {saving ? '저장 중...' : '저장하기'}
                      </button>
                    </div>
                  </div>
                )}

                {addMode === 'bulk' && (
                  <div className="registration-content">
                    <h4>여러 단어 직접 입력</h4>
                    <p>한 행에 한 단어씩 입력해 주세요.</p>

                    <div className="bulk-input-table">
                      <div className="bulk-input-header">
                        <span>영어 단어</span>
                        <span>한글 뜻</span>
                        <span>예문 (선택)</span>
                        <span>삭제</span>
                      </div>

                      {bulkWords.map((word, index) => (
                        <div className="bulk-input-row" key={index}>
                          <input
                            value={word.english}
                            placeholder="영어"
                            onChange={(e) =>
                              setBulkWords((prev) =>
                                prev.map((item, i) =>
                                  i === index
                                    ? { ...item, english: e.target.value }
                                    : item
                                )
                              )
                            }
                          />

                          <input
                            value={word.korean}
                            placeholder="한글 뜻"
                            onChange={(e) =>
                              setBulkWords((prev) =>
                                prev.map((item, i) =>
                                  i === index
                                    ? { ...item, korean: e.target.value }
                                    : item
                                )
                              )
                            }
                          />

                          <input
                            value={word.example}
                            placeholder="예문"
                            onChange={(e) =>
                              setBulkWords((prev) =>
                                prev.map((item, i) =>
                                  i === index
                                    ? { ...item, example: e.target.value }
                                    : item
                                )
                              )
                            }
                          />

                          <button
                            className="remove-row-button"
                            onClick={() => removeBulkRow(index)}
                            disabled={bulkWords.length <= 1}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="form-actions">
                      <button className="cancel-button" onClick={addBulkRow}>
                        + 행 추가
                      </button>

                      <button
                        className="primary-button"
                        onClick={handleBulkSave}
                        disabled={saving}
                      >
                        {saving ? '저장 중...' : '전체 단어 저장'}
                      </button>
                    </div>
                  </div>
                )}

                {addMode === 'excel' && (
                  <div className="registration-content">
                    <h4>엑셀 파일 등록</h4>

                    <p>
                      첫 번째 행은 제목으로 사용합니다.
                      A열은 영어, B열은 한글 뜻, C열은 예문입니다.
                    </p>

                    <div className="excel-upload-area">
                      <input
                        type="file"
                        accept=".xlsx,.xls"
                        onChange={(e) => {
                          setSelectedFile(e.target.files?.[0] ?? null);
                          setExcelPreview([]);
                        }}
                      />

                      {selectedFile && (
                        <p>선택한 파일: {selectedFile.name}</p>
                      )}

                      <button
                        className="primary-button"
                        onClick={handleExcelPreview}
                        disabled={excelLoading}
                      >
                        {excelLoading ? '파일 읽는 중...' : '엑셀 미리보기'}
                      </button>
                    </div>

                    {excelPreview.length > 0 && (
                      <div className="excel-preview">
                        <h4>미리보기 ({excelPreview.length}개 단어)</h4>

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
                              {excelPreview.map((word, index) => (
                                <tr key={index}>
                                  <td>{index + 1}</td>
                                  <td className="english">{word.english}</td>
                                  <td>{word.korean}</td>
                                  <td>{word.example || '-'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        <div className="form-actions">
                          <button
                            className="primary-button"
                            onClick={handleExcelSave}
                            disabled={excelSaving}
                          >
                            {excelSaving ? '저장 중...' : '확인 후 전체 저장'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {editingWordId !== null && (
              <div className="add-word-form edit-word-form">
                <h3>단어 수정</h3>

                <input
                  type="text"
                  placeholder="영어 단어"
                  value={editWord.english}
                  onChange={(e) =>
                    setEditWord({ ...editWord, english: e.target.value })
                  }
                />

                <input
                  type="text"
                  placeholder="한글 뜻"
                  value={editWord.korean}
                  onChange={(e) =>
                    setEditWord({ ...editWord, korean: e.target.value })
                  }
                />

                <input
                  type="text"
                  placeholder="예문 (선택 사항)"
                  value={editWord.example}
                  onChange={(e) =>
                    setEditWord({ ...editWord, example: e.target.value })
                  }
                />

                <div className="form-actions">
                  <button
                    className="primary-button"
                    onClick={handleUpdateWord}
                    disabled={saving}
                  >
                    {saving ? '수정 중...' : '수정 완료'}
                  </button>

                  <button
                    className="cancel-button"
                    onClick={() => setEditingWordId(null)}
                  >
                    취소
                  </button>
                </div>
              </div>
            )}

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
                          onChange={toggleSelectAll}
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
                      <td colSpan={5} className="empty">
                        단어 목록을 불러오는 중입니다...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={5} className="empty">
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
                      <td colSpan={isManageMode ? 5 : 4} className="empty">
                        {words.length === 0
                          ? '등록된 단어가 없습니다.'
                          : '검색 결과가 없습니다.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="table-footer">
              총 {filteredWords.length}개의 단어
            </div>
          </section>

          <section className="quick-section">
            <h3>빠른 학습 메뉴</h3>

            <div className="quick-grid">
              <button
                onClick={() => setActiveMenu('memorize')}
                className="quick-card"
              >
                <span className="quick-icon">◉</span>
                <strong>단어 암기</strong>
                <span>영어와 한글 뜻을 보며 학습하기</span>
                <b>시작하기 →</b>
              </button>

              <button
                onClick={() => setActiveMenu('test')}
                className="quick-card"
              >
                <span className="quick-icon purple">✎</span>
                <strong>랜덤 테스트</strong>
                <span>무작위 순서로 단어 테스트하기</span>
                <b>시작하기 →</b>
              </button>

              <button
                onClick={() => setActiveMenu('print')}
                className="quick-card"
              >
                <span className="quick-icon orange">▧</span>
                <strong>프린트 단어장</strong>
                <span>A4 시험지와 정답지 만들기</span>
                <b>만들기 →</b>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
