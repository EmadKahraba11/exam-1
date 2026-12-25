import React, { useState, useMemo } from 'react';
import { QUIZ_DATA } from './questions';

export default function App() {
  const [view, setView] = useState('home'); // home | quiz
  const [selectedChapter, setSelectedChapter] = useState('all');
  const [mode, setMode] = useState('practice'); // practice | exam
  const [searchTerm, setSearchTerm] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const totalAllQuestions = useMemo(
    () => QUIZ_DATA.reduce((sum, ch) => sum + ch.questions.length, 0),
    []
  );

  const filteredQuestions = useMemo(() => {
    let list = [];
    QUIZ_DATA.forEach((chapter) => {
      if (selectedChapter === 'all' || selectedChapter === chapter.id) {
        chapter.questions.forEach((q) => {
          list.push({
            ...q,
            chapterTitle: chapter.title,
            uid: `${chapter.id}-${q.id}`
          });
        });
      }
    });
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase();
      list = list.filter((item) => item.q.toLowerCase().includes(term));
    }
    return list;
  }, [selectedChapter, searchTerm]);

  const currentQuestion = filteredQuestions[currentIndex] || null;

  const stats = useMemo(() => {
    let answered = 0;
    let correct = 0;
    filteredQuestions.forEach((item) => {
      if (answers[item.uid] !== undefined) {
        answered++;
        if (answers[item.uid] === item.answer) {
          correct++;
        }
      }
    });
    return {
      total: filteredQuestions.length,
      answered,
      correct,
      pct: filteredQuestions.length ? Math.round((answered / filteredQuestions.length) * 100) : 0
    };
  }, [filteredQuestions, answers]);

  const startSession = (chapterId, sessionMode) => {
    setSelectedChapter(chapterId);
    setMode(sessionMode);
    setAnswers({});
    setCurrentIndex(0);
    setSearchTerm('');
    setExamSubmitted(false);
    setView('quiz');
  };

  const handleSelect = (uid, value) => {
    if (mode === 'exam' && examSubmitted) return;
    setAnswers((prev) => ({ ...prev, [uid]: value }));
  };

  const resetQuiz = () => {
    setAnswers({});
    setCurrentIndex(0);
    setExamSubmitted(false);
  };

  return (
    <div className="app-wrapper">
      <header className="header">
        <div>
          <h1 className="brand-title" onClick={() => setView('home')}>
            بنك أسئلة <span>المالية العامة</span>
          </h1>
          <p className="header-sub">منصة تفاعلية للأسئلة والتدريب والاختبار الذاتي</p>
        </div>
        <div className="author-badge">من إعداد Emad Kahraba</div>
      </header>

      {view === 'home' ? (
        <main>
          <section className="hero-box">
            <h2>اختر القسم أو ابدأ امتحاناً شاملاً</h2>
            <p>
              تدرّب على أسئلة الصح والخطأ والاختيار من متعدد مع التصويب الفوري، أو اختبر نفسك في وضع
              الامتحان واحصل على نتيجتك مباشرة.
            </p>
            <div className="btn-group" style={{ justifyContent: 'center' }}>
              <button
                className="btn btn-primary"
                onClick={() => startSession('all', 'exam')}
              >
                ابدأ امتحان شامل ({totalAllQuestions} سؤال)
              </button>
              <button
                className="btn"
                onClick={() => startSession('all', 'practice')}
              >
                تدريب على كل الأسئلة
              </button>
            </div>
          </section>

          <section className="chapters-grid">
            {QUIZ_DATA.map((ch) => (
              <div className="chapter-card" key={ch.id}>
                <div>
                  <h3>{ch.title}</h3>
                  <p className="chapter-meta">{ch.questions.length} سؤال تفاعلي</p>
                </div>
                <div className="btn-group">
                  <button
                    className="btn btn-primary"
                    onClick={() => startSession(ch.id, 'practice')}
                  >
                    تدريب
                  </button>
                  <button
                    className="btn"
                    onClick={() => startSession(ch.id, 'exam')}
                  >
                    امتحان
                  </button>
                </div>
              </div>
            ))}
          </section>
        </main>
      ) : (
        <main>
          <div className="controls-panel">
            <div className="btn-group">
              <button className="btn" onClick={() => setView('home')}>
                ← الرئيسية والأقسام
              </button>
              <button
                className={`btn ${mode === 'practice' ? 'active' : ''}`}
                onClick={() => { setMode('practice'); setExamSubmitted(false); }}
              >
                وضع التدريب
              </button>
              <button
                className={`btn ${mode === 'exam' ? 'active' : ''}`}
                onClick={() => { setMode('exam'); resetQuiz(); }}
              >
                وضع الامتحان
              </button>
              <button className="btn" onClick={resetQuiz}>إعادة البدء</button>
            </div>
            <input
              type="text"
              className="search-input"
              placeholder="ابحث داخل الأسئلة..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentIndex(0); }}
            />
          </div>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.total}</div>
              <div className="stat-label">إجمالي الأسئلة</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.answered}</div>
              <div className="stat-label">تمت الإجابة</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{mode === 'practice' || examSubmitted ? stats.correct : '—'}</div>
              <div className="stat-label">إجابات صحيحة</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.pct}%</div>
              <div className="stat-label">نسبة التقدم</div>
            </div>
          </section>

          <div className="progress-wrap">
            <div className="progress-fill" style={{ width: `${stats.pct}%` }} />
          </div>

          {mode === 'exam' && examSubmitted && (
            <div className="result-card">
              <h2>نتيجة الامتحان</h2>
              <div className="result-score">
                {stats.correct} / {stats.total}
              </div>
              <p className="header-sub">
                النسبة المئوية: {stats.total ? Math.round((stats.correct / stats.total) * 100) : 0}%
              </p>
              <div style={{ marginTop: '16px' }}>
                <button className="btn btn-primary" onClick={resetQuiz}>إعادة الامتحان</button>
              </div>
            </div>
          )}

          {currentQuestion ? (
            <div className="question-card">
              <div className="q-meta">
                <span className="q-badge pink">{currentQuestion.chapterTitle}</span>
                <span className="q-badge">
                  سؤال {currentIndex + 1} من {filteredQuestions.length}
                </span>
              </div>

              <h2 className="q-text">{currentQuestion.q}</h2>

              <div className="options-list">
                {(currentQuestion.type === 'tf'
                  ? [
                      { label: 'صح (✓)', val: true },
                      { label: 'خطأ (✗)', val: false }
                    ]
                  : currentQuestion.options.map((opt, idx) => ({ label: opt, val: idx }))
                ).map((opt) => {
                  const userVal = answers[currentQuestion.uid];
                  const isSelected = userVal === opt.val;
                  const showFeedback = mode === 'practice' ? userVal !== undefined : examSubmitted;
                  const isCorrect = opt.val === currentQuestion.answer;

                  let cls = 'option-btn';
                  if (showFeedback) {
                    if (isCorrect) cls += ' correct';
                    else if (isSelected && !isCorrect) cls += ' wrong';
                  } else if (isSelected) {
                    cls += ' selected';
                  }

                  return (
                    <button
                      key={String(opt.val)}
                      className={cls}
                      onClick={() => handleSelect(currentQuestion.uid, opt.val)}
                    >
                      <span>{opt.label}</span>
                      {showFeedback && isCorrect && <span>✓</span>}
                      {showFeedback && isSelected && !isCorrect && <span>✗</span>}
                    </button>
                  );
                })}
              </div>

              {(mode === 'practice' ? answers[currentQuestion.uid] !== undefined : examSubmitted) &&
                currentQuestion.correction && (
                  <div className="correction-box">
                    <strong>التصويب:</strong> {currentQuestion.correction}
                  </div>
                )}

              <div className="nav-actions">
                <button
                  className="btn"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                >
                  السابق
                </button>

                <div className="btn-group">
                  {mode === 'exam' && !examSubmitted && (
                    <button className="btn btn-primary" onClick={() => setExamSubmitted(true)}>
                      إنهاء وعرض النتيجة
                    </button>
                  )}
                  <button
                    className="btn btn-primary"
                    disabled={currentIndex >= filteredQuestions.length - 1}
                    onClick={() => setCurrentIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))}
                  >
                    التالي
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="result-card">
              <p>لا توجد أسئلة مطابقة لبحثك.</p>
            </div>
          )}
        </main>
      )}

      <footer className="footer">
        من إعداد <strong>Emad Kahraba</strong> • بنك أسئلة المالية العامة
      </footer>
    </div>
  );
}
