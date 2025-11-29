import type { FormEvent } from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function Home() {
  const [workflowId, setWorkflowId] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (workflowId.trim()) {
      navigate(`/execution/${workflowId.trim()}`);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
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
        <h1 style={{ margin: 0, fontSize: '24px', color: '#cccccc' }}>Workflow Orchestrator</h1>
      </header>
      <main
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}
      >
        <div
          style={{
            maxWidth: '500px',
            width: '100%',
            backgroundColor: '#252526',
            border: '1px solid #3e3e42',
            borderRadius: '4px',
            padding: '32px',
          }}
        >
          <h2 style={{ marginTop: 0, fontSize: '20px', color: '#cccccc' }}>
            Connect to Agent Terminal
          </h2>
          <p style={{ color: '#858585', fontSize: '14px', marginBottom: '24px' }}>
            Enter a workflow ID to connect to its agent terminal and interact in real-time.
          </p>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '16px' }}>
              <label
                htmlFor="workflowId"
                style={{
                  display: 'block',
                  marginBottom: '8px',
                  fontSize: '14px',
                  color: '#cccccc',
                }}
              >
                Workflow ID
              </label>
              <input
                id="workflowId"
                type="text"
                value={workflowId}
                onChange={(e) => setWorkflowId(e.target.value)}
                placeholder="e.g., workflow-123"
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  fontSize: '14px',
                  backgroundColor: '#3c3c3c',
                  border: '1px solid #3e3e42',
                  borderRadius: '2px',
                  color: '#cccccc',
                  outline: 'none',
                }}
              />
            </div>
            <button
              type="submit"
              disabled={!workflowId.trim()}
              style={{
                width: '100%',
                padding: '10px 16px',
                fontSize: '14px',
                backgroundColor: workflowId.trim() ? '#0e639c' : '#3e3e42',
                color: workflowId.trim() ? '#ffffff' : '#858585',
                border: 'none',
                borderRadius: '2px',
                cursor: workflowId.trim() ? 'pointer' : 'not-allowed',
              }}
            >
              Connect
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
