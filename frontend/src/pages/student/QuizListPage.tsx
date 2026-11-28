import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { quizzesApi } from '../../api/services';
import { useEnvironment } from '../../context/EnvironmentContext';
import { CardSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import { BookOpen, ChevronRight } from 'lucide-react';

export const QuizListPage: React.FC = () => {
  const { selectedEnvironment } = useEnvironment();
  const { data: quizzes, isLoading, error } = useQuery({
    queryKey: ['quizzes', selectedEnvironment?.id],
    queryFn: () => quizzesApi.list({ environment_id: selectedEnvironment?.id }),
  });


  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Quizzes</h1>
        <p className="text-slate-400 mt-1">Test your knowledge with multiple-choice questions.</p>
      </div>

      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : quizzes?.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No quizzes available"
          description="Check back later — your teacher will add quizzes here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {quizzes?.map(q => (
            <Link
              key={q.id}
              to={`/quizzes/${q.id}`}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-600 rounded-xl p-5 flex items-start justify-between gap-3 transition-colors group"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={q.difficulty as 'beginner' | 'intermediate' | 'advanced'}>{q.difficulty}</Badge>
                  <span className="text-xs text-slate-600">{q.topic}</span>
                </div>
                <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                  {q.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">{q.question_count} questions</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 flex-shrink-0 mt-0.5 transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default QuizListPage;
