import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  EnvironmentProvider,
  useEnvironment,
  getMonacoLanguageForEnvironment,
  getFilenameForEnvironment,
  getStarterCodeForEnvironment,
  DEFAULT_ENVIRONMENTS,
} from '../context/EnvironmentContext';
import { EnvironmentPickerModal } from '../components/ui/EnvironmentPickerModal';
import { EnvironmentPickerDropdown } from '../components/ui/EnvironmentPickerDropdown';

const { mockEnvironments } = vi.hoisted(() => ({
  mockEnvironments: [
    {
      id: 1,
      slug: 'python',
      name: 'Python 3',
      language: 'python',
      file_extension: '.py',
      docker_image: 'cloudlab-python-sandbox:latest',
      compile_command: null,
      run_command: 'python solution.py',
      is_active: true,
      icon: 'python',
      description: 'Python 3.11 with standard scientific and algorithmic libraries.',
    },
    {
      id: 2,
      slug: 'c',
      name: 'C (GCC)',
      language: 'c',
      file_extension: '.c',
      docker_image: 'cloudlab-c-sandbox:latest',
      compile_command: 'gcc -O2 -Wall solution.c -o solution',
      run_command: './solution',
      is_active: true,
      icon: 'c',
      description: 'C programming with GCC 13.',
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
      icon: 'java',
      description: 'Java 17 OpenJDK.',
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
  ],
}));

// Mock API client and services
vi.mock('../api/client', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
  getErrorMessage: vi.fn((err: any) => err?.message || 'Error occurred'),
}));

vi.mock('../api/services', () => ({
  environmentsApi: {
    list: vi.fn().mockResolvedValue(mockEnvironments),
    getMyEnvironment: vi.fn().mockResolvedValue({ selected_environment_id: 1, environment: mockEnvironments[0] }),
    setMyEnvironment: vi.fn().mockImplementation((id: number) => {
      const match = mockEnvironments.find(e => e.id === id);
      return Promise.resolve({ selected_environment_id: id, environment: match });
    }),
  },
  authApi: {
    getMe: vi.fn().mockResolvedValue({
      id: 1,
      email: 'student@example.com',
      role: 'student',
      is_active: true,
      selected_environment_id: 1,
    }),
  },
}));

const createWrapper = () => {
  const qc = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <EnvironmentProvider>
          {children}
        </EnvironmentProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Multi-Environment System', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('Environment Helpers', () => {
    it('maps environment slugs to proper Monaco editor languages', () => {
      expect(getMonacoLanguageForEnvironment('python')).toBe('python');
      expect(getMonacoLanguageForEnvironment('c')).toBe('c');
      expect(getMonacoLanguageForEnvironment('java')).toBe('java');
      expect(getMonacoLanguageForEnvironment('linux')).toBe('shell');
      expect(getMonacoLanguageForEnvironment('unknown')).toBe('python');
    });

    it('maps environment slugs to appropriate filenames', () => {
      expect(getFilenameForEnvironment({ slug: 'python' } as any)).toBe('main.py');
      expect(getFilenameForEnvironment({ slug: 'c' } as any)).toBe('main.c');
      expect(getFilenameForEnvironment({ slug: 'java' } as any)).toBe('Main.java');
      expect(getFilenameForEnvironment({ slug: 'linux' } as any)).toBe('commands.sh');
    });

    it('provides valid starter templates for all supported languages', () => {
      const pythonStarter = getStarterCodeForEnvironment('python');
      expect(pythonStarter).toContain('# Write your solution here');

      const cStarter = getStarterCodeForEnvironment('c');
      expect(cStarter).toContain('#include <stdio.h>');
      expect(cStarter).toContain('int main()');

      const javaStarter = getStarterCodeForEnvironment('java');
      expect(javaStarter).toContain('public class Main');
      expect(javaStarter).toContain('public static void main');

      const linuxStarter = getStarterCodeForEnvironment('linux');
      expect(linuxStarter).toContain('# Enter your commands here');
    });
  });

  describe('EnvironmentPickerModal', () => {
    it('renders all 4 environment cards including Linux', () => {
      render(
        <EnvironmentPickerModal
          isOpen={true}
          onClose={vi.fn()}
        />,
        { wrapper: createWrapper() }
      );

      expect(screen.getByText('Python 3')).toBeInTheDocument();
      expect(screen.getByText('C (GCC)')).toBeInTheDocument();
      expect(screen.getByText('Java 17')).toBeInTheDocument();
      expect(screen.getByText('Linux (Ubuntu)')).toBeInTheDocument();
    });

    it('renders Linux (Ubuntu) as active and selectable without Coming soon badge', () => {
      render(
        <EnvironmentPickerModal
          isOpen={true}
          onClose={vi.fn()}
        />,
        { wrapper: createWrapper() }
      );

      expect(screen.queryByText('Coming soon')).not.toBeInTheDocument();

      const linuxCard = screen.getByTestId('env-card-linux');
      expect(linuxCard).not.toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(linuxCard);
    });

    it('allows selecting an active environment like C or Java', () => {
      render(
        <EnvironmentPickerModal
          isOpen={true}
          onClose={vi.fn()}
        />,
        { wrapper: createWrapper() }
      );

      const cCard = screen.getByTestId('env-card-c');
      expect(cCard).not.toHaveAttribute('aria-disabled', 'true');
      fireEvent.click(cCard);
    });
  });

  describe('EnvironmentPickerDropdown', () => {
    it('displays the current active environment in the header and opens dropdown on click', async () => {
      render(
        <div data-theme="dark">
          <EnvironmentPickerDropdown />
        </div>,
        { wrapper: createWrapper() }
      );

      // Initially renders default environment Python 3
      expect(screen.getByText('Python 3')).toBeInTheDocument();

      // Click to open dropdown
      const trigger = screen.getByTestId('env-picker-trigger');
      fireEvent.click(trigger);

      // Verify options are displayed
      expect(screen.getByText('C (GCC)')).toBeInTheDocument();
      expect(screen.getByText('Java 17')).toBeInTheDocument();
      expect(screen.getByText('Linux (Ubuntu)')).toBeInTheDocument();
    });
  });

  describe('Context Hook & Switching', () => {
    const TestConsumer: React.FC = () => {
      const { selectedEnvironment, setSelectedEnvironment, environments } = useEnvironment();
      const cEnv = environments.find(e => e.slug === 'c');
      return (
        <div>
          <span data-testid="active-env">{selectedEnvironment?.name}</span>
          <span data-testid="env-count">{environments.length}</span>
          <button data-testid="switch-to-c" onClick={() => cEnv && setSelectedEnvironment(cEnv)}>
            Switch to C
          </button>
        </div>
      );
    };

    it('provides selected environment and updates active state on switch', async () => {
      render(<TestConsumer />, { wrapper: createWrapper() });

      expect(screen.getByTestId('active-env')).toHaveTextContent('Python 3');
      expect(screen.getByTestId('env-count')).toHaveTextContent('4');

      const switchBtn = screen.getByTestId('switch-to-c');
      fireEvent.click(switchBtn);

      await waitFor(() => {
        expect(screen.getByTestId('active-env')).toHaveTextContent('C (GCC)');
      });
    });
  });
});
