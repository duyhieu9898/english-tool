import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import { useQuizDraft } from '@/hooks/useQuizDraft';
import { StudyBar, PracticeResult } from '@/components/layout/StudyBar';
import { libraryBack, skillList } from '@/libraryRoutes';
import { PracticeError } from '@/pages/library/PracticeError';
import React, { useState, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useReadingLesson } from '@/hooks/useApi';
import { useQuizFlow } from '@/hooks/useQuizFlow';
import { useTTS } from '@/hooks/useTTS';
import { PageDetail } from '@/components/layout/PageDetailContainer';
import { BookOpen, CheckCircle2, ChevronRight, Check, Volume2, Languages } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizOption } from '@/components/common/QuizOption';

export const ReadingDetail: React.FC = () => {
  const { level, lessonId } = useParams<{ level: string; lessonId: string }>();

  const back = libraryBack(useLocation().state, skillList('reading', level));
  const { speak } = useTTS();

  const { isError, refetch, data: lesson } = useReadingLesson(lessonId!);

  const [mode, setMode] = useState<'READING' | 'QUIZ' | 'COMPLETED'>('READING');
  const [showTranslation, setShowTranslation] = useState(false);

  const [showExplanation, setShowExplanation] = useState(false);
  const [showReference, setShowReference] = useState(false);

  const onComplete = useCallback(() => setMode('COMPLETED'), []);

  const {
    currentQuestionIndex,
    nextQuestion: advanceQuestion,
    markCorrect,
    markIncorrect,
  } = useQuizFlow({
    totalQuestions: lesson?.questions?.length ?? 0,
    lessonId: lesson?.id ?? '',
    lessonSlug: lesson?.slug ?? '',
    lessonType: 'reading',
    onComplete,
  });

  const { selectedOption, setSelectedOption } = useQuizDraft(
    'reading.' + lessonId,
    currentQuestionIndex,
  );
  if (isError) return <PracticeError back={back} retry={() => void refetch()} />;
  if (!lesson)
    return (
      <PageDetail className="mx-auto w-full max-w-4xl">
        <Notice state="loading">Loading activity…</Notice>
      </PageDetail>
    );

  const handleStartQuiz = () => {
    if (!lesson.questions || lesson.questions.length === 0) {
      onComplete();
    } else {
      setMode('QUIZ');
      setShowReference(false);
    }
  };

  const checkAnswer = () => {
    if (!selectedOption) return;
    const q = lesson.questions[currentQuestionIndex];
    if (selectedOption === q.answer) {
      markCorrect();
      setShowExplanation(true);
    } else {
      markIncorrect();
      setSelectedOption(null);
    }
  };

  const nextQuestion = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    advanceQuestion();
  };

  return (
    <PageDetail className="max-w-4xl w-full mx-auto">
      <StudyBar
        rest={mode !== 'COMPLETED'}
        back={back}
        title={lesson.title}
        progress={
          mode === 'QUIZ'
            ? 'Question ' + (currentQuestionIndex + 1) + '/' + lesson.questions.length
            : mode === 'COMPLETED'
              ? 'Completed'
              : 'Reading comprehension'
        }
      />
      {mode === 'QUIZ' && (
        <Button variant="ghost" onClick={() => setMode('READING')}>
          Về bài đọc
        </Button>
      )}
      <div className="flex-1 flex flex-col relative">
        {mode === 'READING' && (
          <div>
            <h1 className="text-heading font-bold mb-4">{lesson.title}</h1>
            <p className="inline-block px-3 py-1 bg-navy text-white font-bold uppercase rounded-md mb-8">
              {lesson.topic}
            </p>

            <div className="prose dark:prose-invert max-w-none text-lg">
              <div className="mb-4 flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowTranslation(!showTranslation)}
                >
                  <Languages className="w-5 h-5 mr-2" />{' '}
                  {showTranslation ? 'Hide translation' : 'Show translation'}
                </Button>
              </div>

              <Card padding="lg" className="mb-8 whitespace-pre-line border-2 border-divider leading-relaxed">
                {lesson.content}
              </Card>

              {showTranslation && lesson.translation && (
                <div className="leading-relaxed bg-soft p-8 rounded-panel whitespace-pre-line mb-8 text-ink italic border-2 border-divider border-dashed">
                  {lesson.translation}
                </div>
              )}

              {lesson.vocabulary_highlights && lesson.vocabulary_highlights.length > 0 && (
                <div className="mt-6 md:mt-12 bg-surface rounded-panel border-2 border-divider p-6">
                  <h3 className="text-2xl font-bold tracking-tight text-ink flex items-center gap-2 mb-6 border-b border-divider pb-4">
                    <BookOpen className="w-6 h-6 stroke-3" /> Vocabulary Highlights
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {lesson.vocabulary_highlights.map((vh, i) => (
                      <div
                        key={i}
                        className="flex items-start justify-between p-4 rounded-control border-2 border-divider bg-soft"
                      >
                        <div>
                          <span className="font-bold text-xl text-ink block mb-1 uppercase">
                            {vh.word}
                          </span>
                          <span className="font-medium text-muted">
                            {vh.meaning}
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => speak(vh.word)}
                          aria-label={'Pronounce ' + vh.word}
                          className="size-11 shrink-0 p-0"
                        >
                          <Volume2 className="w-6 h-6 stroke-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {!lesson.questions?.length && (
              <Notice state="empty">There are no comprehension questions for this passage.</Notice>
            )}
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="md" onClick={handleStartQuiz}>
                {lesson.questions?.length ? 'Answer questions' : 'Finish reading'} <ChevronRight className="w-6 h-6 stroke-3 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {mode === 'QUIZ' && lesson.questions[currentQuestionIndex] && (
          <div className="p-6 flex flex-col h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-4 border-b border-divider pb-4">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-ink tracking-widest uppercase bg-highlight px-3 py-1 rounded-lg border border-divider">
                  QUIZ
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-pressed={showReference}
                  onClick={() => setShowReference(!showReference)}
                >
                  {showReference ? 'Hide passage' : 'Show passage'}
                </Button>
              </div>
              <span className="text-xl font-bold text-ink">
                {currentQuestionIndex + 1} / {lesson.questions.length}
              </span>
            </div>

            {showReference && (
              <div className="mb-6 p-4 bg-soft border-2 border-divider rounded-control max-h-48 overflow-y-auto text-base font-medium leading-relaxed">
                {lesson.content}
              </div>
            )}

            <h2 className="text-2xl font-bold mb-6 text-ink leading-tight">
              {lesson.questions[currentQuestionIndex].question}
            </h2>

            <div className="space-y-4 flex-1">
              {lesson.questions[currentQuestionIndex].options.map((opt, i) => (
                <QuizOption
                  key={i}
                  label={opt}
                  isSelected={selectedOption === opt}
                  showResult={showExplanation}
                  isCorrect={opt === lesson.questions[currentQuestionIndex].answer}
                  onClick={() => setSelectedOption(opt)}
                />
              ))}
            </div>

            <div className="mt-6">
              {!showExplanation ? (
                <Button
                  variant="primary"
                  size="md"
                  fullWidth
                  disabled={!selectedOption}
                  onClick={checkAnswer}
                >
                  Check <Check className="w-6 h-6 stroke-3 ml-2" />
                </Button>
              ) : (
                <div className="space-y-6">
                  <div className="p-4 bg-highlight text-ink rounded-panel border-2 border-divider">
                    <div className="font-bold text-2xl mb-2 flex items-center gap-3">
                      <CheckCircle2 className="size-6 text-positive" />
                      Correct
                    </div>
                    <div className="font-medium text-lg leading-relaxed">
                      {lesson.questions[currentQuestionIndex].explanation}
                    </div>
                  </div>
                  <Button variant="primary" size="md" fullWidth onClick={nextQuestion}>
                    Câu tiếp theo <ChevronRight className="w-6 h-6 stroke-3 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {mode === 'COMPLETED' && (
          <PracticeResult back={back}>
            Đã luyện {lesson.questions.length} câu đọc hiểu.
          </PracticeResult>
        )}
      </div>
    </PageDetail>
  );
};
