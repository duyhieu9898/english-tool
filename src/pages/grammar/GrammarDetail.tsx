import { Card } from '@/components/ui/Card';
import { Notice } from '@/components/ui/Notice';
import Markdown from 'react-markdown';
import { useQuizDraft } from '@/hooks/useQuizDraft';
import { StudyBar, PracticeResult } from '@/components/layout/StudyBar';
import { libraryBack, skillList } from '@/libraryRoutes';
import { PracticeError } from '@/pages/library/PracticeError';
import React, { useState, useCallback } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { useGrammarLesson } from '@/hooks/useApi';
import { useQuizFlow } from '@/hooks/useQuizFlow';
import { BookOpen, CheckCircle2, ChevronRight, Check } from 'lucide-react';
import { PageDetail } from '@/components/layout/PageDetailContainer';
import { Button } from '@/components/ui/Button';
import { QuizOption } from '@/components/common/QuizOption';

function GrammarMarkdown({ children }: { children: string }) {
  return (
    <div className="space-y-3 wrap-break-word [&_a]:text-accent [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&_pre]:overflow-x-auto">
      <Markdown skipHtml>{children}</Markdown>
    </div>
  );
}

export const GrammarDetail: React.FC = () => {
  const { level, lessonId } = useParams<{ level: string; lessonId: string }>();

  const back = libraryBack(useLocation().state, skillList('grammar', level));

  const { isError, refetch, data: lesson } = useGrammarLesson(lessonId!);

  const [mode, setMode] = useState<'THEORY' | 'QUIZ' | 'COMPLETED'>('THEORY');

  const [showExplanation, setShowExplanation] = useState(false);

  const onComplete = useCallback(() => setMode('COMPLETED'), []);

  const {
    currentQuestionIndex,
    nextQuestion: advanceQuestion,
    markCorrect,
    markIncorrect,
  } = useQuizFlow({
    totalQuestions: lesson?.practice?.length ?? 0,
    lessonId: lesson?.id ?? '',
    lessonSlug: lesson?.slug ?? '',
    lessonType: 'grammar',
    onComplete,
  });

  const { selectedOption, setSelectedOption } = useQuizDraft(
    'grammar.' + lessonId,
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
    if (!lesson.practice || lesson.practice.length === 0) {
      onComplete();
    } else {
      setMode('QUIZ');
    }
  };

  const checkAnswer = () => {
    if (!selectedOption) return;
    const q = lesson.practice[currentQuestionIndex];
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
            ? 'Question ' + (currentQuestionIndex + 1) + '/' + lesson.practice.length
            : mode === 'COMPLETED'
              ? 'Completed'
              : 'Grammar'
        }
      />
      <div className="flex-1 flex flex-col relative">
        {mode === 'THEORY' && (
          <div>
            <h1 className="text-heading font-bold mb-4">{lesson.title}</h1>
            <p className="text-xl font-bold text-muted mb-8 border-b border-divider pb-6">
              {lesson.description}
            </p>

            <div className="prose dark:prose-invert max-w-none">
              <h3 className="text-2xl font-bold tracking-tight text-ink flex items-center gap-3 mb-6">
                <BookOpen className="w-6 h-6 stroke-3" /> Theory
              </h3>
              <div className="mb-8 text-lg font-medium leading-relaxed"><GrammarMarkdown>{lesson.theory}</GrammarMarkdown></div>

              {lesson.structures.length > 0 && (
                <>
                  <h3 className="text-2xl font-bold tracking-tight text-ink mb-6">
                    Structures
                  </h3>
                  <div className="space-y-6 mb-10">
                    {lesson.structures.map((st, i) => (
                      <Card key={i} padding="sm" className="border-2 border-divider bg-soft">
                        <div className="font-bold text-xl text-ink mb-2 uppercase">
                          {st.name}
                        </div>
                        <code className="text-accent font-bold text-lg block mb-3 bg-canvas p-3 border-2 border-divider rounded-control">
                          {st.formula}
                        </code>
                        <div className="text-muted font-medium italic">
                          "{st.example}"
                        </div>
                      </Card>
                    ))}
                  </div>
                </>
              )}

              {lesson.tips.length > 0 && (
                <>
                  <h3 className="text-2xl font-bold tracking-tight text-ink mb-6">
                    Tips
                  </h3>
                  <ul className="list-disc pl-6 space-y-3 font-medium text-lg text-muted mb-8">
                    {lesson.tips.map((tip, i) => (
                      <li key={i}><GrammarMarkdown>{tip}</GrammarMarkdown></li>
                    ))}
                  </ul>
                </>
              )}
            </div>

            {!lesson.practice?.length && (
              <Notice state="empty">There are no practice questions for this lesson.</Notice>
            )}
            <div className="mt-6 md:mt-12 flex justify-end">
              <Button variant="primary" size="md" onClick={handleStartQuiz}>
                {lesson.practice?.length ? 'Start practice' : 'Finish lesson'} <ChevronRight className="w-6 h-6 stroke-3 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {mode === 'QUIZ' && lesson.practice[currentQuestionIndex] && (
          <div className="p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-4 border-b border-divider pb-4">
              <span className="text-sm font-bold text-ink tracking-widest uppercase bg-highlight px-3 py-1 rounded-lg border border-divider">
                Practice
              </span>
              <span className="text-xl font-bold text-ink">
                {currentQuestionIndex + 1} / {lesson.practice.length}
              </span>
            </div>

            <h2 className="text-3xl font-bold mb-10 text-ink leading-tight">
              {lesson.practice[currentQuestionIndex].question}
            </h2>

            <div className="space-y-4 flex-1">
              {lesson.practice[currentQuestionIndex].options.map((opt, i) => (
                <QuizOption
                  key={i}
                  label={opt}
                  isSelected={selectedOption === opt}
                  showResult={showExplanation}
                  isCorrect={opt === lesson.practice[currentQuestionIndex].answer}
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
                    <div className="font-bold text-2xl mb-2 flex items-center gap-2">
                      <CheckCircle2 className="w-8 h-8 text-positive" />{' '}
                      Correct
                    </div>
                    <div className="font-medium text-lg">
                      <GrammarMarkdown>{lesson.practice[currentQuestionIndex].explanation}</GrammarMarkdown>
                    </div>
                  </div>
                  <Button variant="primary" size="md" fullWidth onClick={nextQuestion}>
                    Next question <ChevronRight className="w-6 h-6 stroke-3 ml-2" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        {mode === 'COMPLETED' && (
          <PracticeResult back={back}>
            You practiced {lesson.practice.length} grammar questions.
          </PracticeResult>
        )}
      </div>
    </PageDetail>
  );
};
