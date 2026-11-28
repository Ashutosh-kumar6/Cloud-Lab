import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { exercisesApi } from '../../api/services';
import { useEnvironment } from '../../context/EnvironmentContext';
import { CardSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/EmptyState';
import { ErrorAlert } from '../../components/ErrorAlert';
import { Badge } from '../../components/Badge';
import { getErrorMessage } from '../../api/client';
import { Search, Code2, ChevronRight, Terminal } from 'lucide-react';

const TOPICS = ['All', 'Python', 'Algorithms', 'Data Structures', 'OOP', 'Databases', 'Async', 'basics', 'pointers', 'strings', 'conditionals', 'loops'];
const DIFFICULTIES = ['All', 'beginner', 'intermediate', 'advanced', 'easy', 'medium', 'hard'];

export const ExerciseListPage: React.FC = () => {
  const { selectedEnvironment } = useEnvironment();
  const [search, setSearch] = useState('');
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');

  const { data: exercises, isLoading, error } = useQuery({
    queryKey: ['exercises', topic, difficulty, selectedEnvironment?.id],
    queryFn: () => exercisesApi.list({
      topic: topic !== 'All' ? topic : undefined,
      difficulty: difficulty !== 'All' ? difficulty : undefined,
      environment_id: selectedEnvironment?.id,
    }),
  });


  const filtered = exercises?.filter(ex =>
    !search ||
    ex.title.toLowerCase().includes(search.toLowerCase()) ||
    (ex.description && ex.description.toLowerCase().includes(search.toLowerCase()))
  ) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Coding Exercises</h1>
        <p className="text-slate-400 mt-1">Practice problems with auto-grading and AI explanations.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="search"
            placeholder="Search exercises…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
        </div>
        <select
          value={topic}
          onChange={e => setTopic(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
        >
          {TOPICS.map(t => <option key={t}>{t}</option>)}
        </select>
        <select
          value={difficulty}
          onChange={e => setDifficulty(e.target.value)}
          className="bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
        >
          {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
        </select>
      </div>

      {error && <ErrorAlert message={getErrorMessage(error)} />}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No exercises found"
          description="Try adjusting your search or filters."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map(ex => (
            <Link
              key={ex.id}
              to={`/exercises/${ex.id}`}
              className="bg-slate-900 border border-slate-800 hover:border-indigo-600 rounded-xl p-5 flex items-start justify-between gap-3 transition-colors group"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Badge variant={ex.difficulty as 'beginner' | 'intermediate' | 'advanced'}>{ex.difficulty}</Badge>
                  <span className="text-xs text-slate-600">{ex.topic}</span>
                </div>
                <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors truncate">
                  {ex.title}
                </h3>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2">{ex.description}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-indigo-400 flex-shrink-0 mt-0.5 transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default ExerciseListPage;
