import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { environmentsApi } from '../api/services';
import type { Environment } from '../api/types';
import { useAuth } from '../auth/AuthContext';

export const DEFAULT_ENVIRONMENTS: Environment[] = [
  {
    id: 1,
    slug: 'python',
    name: 'Python 3',
    language: 'python',
    file_extension: '.py',
    docker_image: 'cloudlab-python-sandbox:latest',
    compile_command: null,
    run_command: 'python3 /work/main.py',
    is_active: true,
    icon: 'terminal',
    description: 'Python 3.12 sandbox with standard library for data structures, algorithms, and logic.',
  },
  {
    id: 2,
    slug: 'c',
    name: 'C (GCC)',
    language: 'c',
    file_extension: '.c',
    docker_image: 'cloudlab-c-sandbox:latest',
    compile_command: 'gcc -O2 -Wall main.c -o main',
    run_command: './main',
    is_active: true,
    icon: 'cpu',
    description: 'Modern GCC 13 compiler on Alpine Linux. Master pointers, arrays, memory management, and I/O.',
  },
  {
    id: 3,
    slug: 'java',
    name: 'Java 17',
    language: 'java',
    file_extension: '.java',
    docker_image: 'cloudlab-java-sandbox:latest',
    compile_command: 'javac Main.java',
    run_command: 'java Main',
    is_active: true,
    icon: 'coffee',
    description: 'Eclipse Temurin OpenJDK 17 sandbox. Build class-based solutions, collections, and algorithms.',
  },
  {
    id: 4,
    slug: 'linux',
    name: 'Linux (Ubuntu)',
    language: 'bash',
    file_extension: '.sh',
    docker_image: 'cloudlab-ubuntu-sandbox:latest',
    compile_command: null,
    run_command: 'bash /home/runner/solution.sh',
    is_active: true,
    icon: 'terminal',
    description: 'Interactive command practice mode in an isolated Ubuntu Linux sandbox.',
  },
];

export function getStarterCodeForEnvironment(env?: Environment | string | null): string {
  const slug = (typeof env === 'string' ? env : env?.slug)?.toLowerCase() || 'python';
  if (slug === 'c') {
    return '#include <stdio.h>\n#include <stdlib.h>\n\nint main() {\n    // Write your C solution here\n    return 0;\n}\n';
  }
  if (slug === 'java') {
    return 'import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        // Write your Java solution here\n    }\n}\n';
  }
  if (slug === 'linux') {
    return '# Enter your commands here\n';
  }
  return '# Write your solution here\n';
}

export function getMonacoLanguageForEnvironment(env?: Environment | string | null): string {
  const slug = (typeof env === 'string' ? env : env?.slug)?.toLowerCase() || 'python';
  if (slug === 'c') return 'c';
  if (slug === 'java') return 'java';
  if (slug === 'linux') return 'shell';
  return 'python';
}

export function getFilenameForEnvironment(env?: Environment | null): string {
  const slug = env?.slug?.toLowerCase() || 'python';
  if (slug === 'c') return 'main.c';
  if (slug === 'java') return 'Main.java';
  if (slug === 'linux') return 'commands.sh';
  return 'main.py';
}

interface EnvironmentContextType {
  environments: Environment[];
  selectedEnvironment: Environment;
  setSelectedEnvironment: (env: Environment) => Promise<void>;
  isLoading: boolean;
  isPickerOpen: boolean;
  setIsPickerOpen: (open: boolean) => void;
  starterCode: string;
  monacoLanguage: string;
  filename: string;
}

const EnvironmentContext = createContext<EnvironmentContextType | undefined>(undefined);

const STORAGE_ENV_ID_KEY = 'cloudlab_selected_env_id';
const STORAGE_PICKER_SEEN_KEY = 'cloudlab_env_picker_seen';

export const EnvironmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  let user: any = null;
  try {
    const auth = useAuth();
    user = auth.user;
  } catch {
    // When rendered outside AuthProvider (e.g. isolated unit test)
  }
  const qc = useQueryClient();

  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [selectedEnvId, setSelectedEnvId] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_ENV_ID_KEY);
      if (stored) return Number(stored);
    } catch {
      // ignore
    }
    return 1; // Default to python
  });

  // Fetch environments list from API
  const { data: apiEnvs, isLoading } = useQuery({
    queryKey: ['environments'],
    queryFn: environmentsApi.list,
    staleTime: 60_000,
    retry: 1,
  });

  // Combine with default fallback environments if backend returns empty or loading
  const environments = useMemo(() => {
    if (apiEnvs && apiEnvs.length > 0) return apiEnvs;
    return DEFAULT_ENVIRONMENTS;
  }, [apiEnvs]);

  // Match selected environment
  const selectedEnvironment = useMemo(() => {
    const found = environments.find(e => e.id === selectedEnvId) ||
                  environments.find(e => e.slug === 'python') ||
                  environments[0] ||
                  DEFAULT_ENVIRONMENTS[0];
    return found;
  }, [environments, selectedEnvId]);

  // Sync with user's backend profile on login
  useEffect(() => {
    if (user?.selected_environment_id) {
      setSelectedEnvId(user.selected_environment_id);
      try {
        localStorage.setItem(STORAGE_ENV_ID_KEY, String(user.selected_environment_id));
      } catch {
        // ignore
      }
    }
  }, [user?.selected_environment_id]);

  // Trigger environment picker modal after first login if student hasn't explicitly chosen
  useEffect(() => {
    if (user && user.role === 'student') {
      try {
        const seen = localStorage.getItem(STORAGE_PICKER_SEEN_KEY);
        if (!seen && !user.selected_environment_id) {
          setIsPickerOpen(true);
        }
      } catch {
        // ignore
      }
    }
  }, [user]);

  const setSelectedEnvironment = useCallback(async (env: Environment) => {
    if (!env.is_active) return;

    setSelectedEnvId(env.id);
    try {
      localStorage.setItem(STORAGE_ENV_ID_KEY, String(env.id));
      localStorage.setItem(STORAGE_PICKER_SEEN_KEY, 'true');
    } catch {
      // ignore
    }

    // Call API to persist user's preference if signed in
    if (user) {
      try {
        await environmentsApi.setMyEnvironment(env.id);
      } catch {
        // ignore network error
      }
    }

    // Invalidate queries so all cards, lists, and study plans update immediately
    qc.invalidateQueries({ queryKey: ['exercises'] });
    qc.invalidateQueries({ queryKey: ['teacher-exercises'] });
    qc.invalidateQueries({ queryKey: ['quizzes'] });
    qc.invalidateQueries({ queryKey: ['notes'] });
    qc.invalidateQueries({ queryKey: ['my-progress'] });
    qc.invalidateQueries({ queryKey: ['my-recommendations'] });
  }, [user, qc]);

  const starterCode = useMemo(() => getStarterCodeForEnvironment(selectedEnvironment), [selectedEnvironment]);
  const monacoLanguage = useMemo(() => getMonacoLanguageForEnvironment(selectedEnvironment), [selectedEnvironment]);
  const filename = useMemo(() => getFilenameForEnvironment(selectedEnvironment), [selectedEnvironment]);

  return (
    <EnvironmentContext.Provider
      value={{
        environments,
        selectedEnvironment,
        setSelectedEnvironment,
        isLoading,
        isPickerOpen,
        setIsPickerOpen,
        starterCode,
        monacoLanguage,
        filename,
      }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
};

const DEFAULT_ENV_CONTEXT: EnvironmentContextType = {
  environments: DEFAULT_ENVIRONMENTS,
  selectedEnvironment: DEFAULT_ENVIRONMENTS[0],
  setSelectedEnvironment: async () => {},
  isLoading: false,
  isPickerOpen: false,
  setIsPickerOpen: () => {},
  starterCode: getStarterCodeForEnvironment(DEFAULT_ENVIRONMENTS[0]),
  monacoLanguage: 'python',
  filename: 'main.py',
};

export const useEnvironment = (): EnvironmentContextType => {
  const ctx = useContext(EnvironmentContext);
  if (!ctx) {
    return DEFAULT_ENV_CONTEXT;
  }
  return ctx;
};
