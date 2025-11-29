import { useParams } from 'react-router-dom';

import { AgentTerminal } from '../components/AgentTerminal';

export function ExecutionDetail() {
  const { workflowId } = useParams<{ workflowId: string }>();

  if (!workflowId) {
    return (
      <div style={{ padding: '20px', color: '#cccccc' }}>
        <h1>Invalid Execution</h1>
        <p>No workflow ID provided</p>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        backgroundColor: '#1e1e1e',
      }}
    >
      <header
        style={{
          padding: '16px 24px',
          backgroundColor: '#2d2d30',
          borderBottom: '1px solid #3e3e42',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '20px', color: '#cccccc' }}>Execution Detail</h1>
        <p style={{ margin: '4px 0 0', fontSize: '14px', color: '#858585' }}>
          Workflow ID: {workflowId}
        </p>
      </header>
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <AgentTerminal workflowId={workflowId} />
      </main>
    </div>
  );
}
