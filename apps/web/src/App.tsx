import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { ThemeProvider } from 'styled-components';

import { ErrorBoundary } from './components/ErrorBoundary';
import { theme, GlobalStyles } from './design-system';
import { Dashboard } from './pages/Dashboard';
import { ExecutionView } from './pages/ExecutionView';
import { WorkflowEditor } from './pages/WorkflowEditor';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider theme={theme}>
        <GlobalStyles />
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workflows/:id" element={<WorkflowEditor />} />
              <Route path="/executions/:id" element={<ExecutionView />} />
            </Routes>
          </BrowserRouter>
          <Toaster position="top-right" richColors />
        </QueryClientProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
