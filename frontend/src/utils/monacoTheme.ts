/**
 * Custom Eye-Protection Theme for Monaco Editor
 * Warm, low-blue-light paper color scheme with soft syntax highlighting.
 */
export function configureMonacoThemes(monaco: any) {
  if (!monaco || !monaco.editor || !monaco.editor.defineTheme) return;

  // Eye Protection theme: warm background (#faf3e0), dark brown text (#433422), terracotta keywords (#9a480a)
  monaco.editor.defineTheme('eye-theme', {
    base: 'vs',
    inherit: true,
    rules: [
      { token: '', foreground: '433422', background: 'faf3e0' },
      { token: 'keyword', foreground: '9a480a', fontStyle: 'bold' },
      { token: 'string', foreground: '476e30' },
      { token: 'number', foreground: 'ad6f14' },
      { token: 'comment', foreground: '8f775c', fontStyle: 'italic' },
      { token: 'type', foreground: '718256' },
      { token: 'identifier', foreground: '433422' },
      { token: 'delimiter', foreground: '6e5944' },
      { token: 'operator', foreground: '9a480a' },
    ],
    colors: {
      'editor.background': '#faf3e0',
      'editor.foreground': '#433422',
      'editor.lineHighlightBackground': '#f3e8cf',
      'editorLineNumber.foreground': '#9e856b',
      'editorLineNumber.activeForeground': '#433422',
      'editorCursor.foreground': '#9a480a',
      'editor.selectionBackground': '#e6dac0',
      'editor.inactiveSelectionBackground': '#eee3cb',
      'editorIndentGuide.background': '#e6dac0',
      'editorIndentGuide.activeBackground': '#d8c6a5',
    },
  });
}
