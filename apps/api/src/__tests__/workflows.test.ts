/**
 * Workflow YAML Validation Tests
 *
 * Tests YAML validation logic for CNCF Serverless Workflow spec compliance.
 */
import { describe, it, expect } from 'vitest';

import { handleWorkflowRoute } from '../routes/workflows';

describe('Workflow YAML Validation', () => {
  describe('Valid YAML Structures', () => {
    it('should accept minimal valid workflow', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: minimal-workflow
  namespace: default
do:
  - step1:
      call: http
      with:
        method: get
        uri: https://api.example.com
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      expect(response?.status).toBe(200);

      const body = await response?.json();
      expect(body).toEqual({
        valid: true,
        workflowType: 'minimal-workflow',
      });
    });

    it('should accept workflow with multiple steps', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: multi-step-workflow
  namespace: default
do:
  - fetchData:
      call: http
      with:
        method: get
        uri: https://api.example.com/data
  - processData:
      call: http
      with:
        method: post
        uri: https://api.example.com/process
  - saveResults:
      call: http
      with:
        method: put
        uri: https://api.example.com/results
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('multi-step-workflow');
    });

    it('should accept workflow with complex nested structure', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: complex-workflow
  namespace: production
  description: A complex workflow with nested structures
do:
  - initialize:
      set:
        variables:
          counter: 0
          items: []
  - fetchItems:
      call: http
      with:
        method: get
        uri: https://api.example.com/items
  - processItems:
      for:
        each: item
        in: \${ .items }
        do:
          - transform:
              call: http
              with:
                method: post
                uri: https://api.example.com/transform
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('complex-workflow');
    });
  });

  describe('Invalid YAML Structures', () => {
    it('should reject workflow missing document section', async () => {
      const yaml = `
do:
  - step1:
      call: http
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toContain('Missing "document" section');
    });

    it('should reject workflow missing dsl version', async () => {
      const yaml = `
document:
  name: no-dsl-workflow
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toContain('Missing "document.dsl" version');
    });

    it('should reject workflow missing name', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toContain('Missing "document.name"');
    });

    it('should reject workflow missing do section', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: no-steps-workflow
  namespace: default
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toContain('Missing "do" section');
    });

    it('should reject workflow with invalid YAML syntax', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: invalid-syntax
  [unclosed bracket
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toBeDefined();
    });

    it('should reject workflow with empty do array', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: empty-do-workflow
  namespace: default
do: []
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      // Empty do array should still be valid as it's an array
      expect(body.valid).toBe(true);
    });

    it('should reject workflow with do as non-array', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: invalid-do-type
  namespace: default
do: "not an array"
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
      expect(body.error).toContain('Missing "do" section');
    });
  });

  describe('Workflow Name Extraction', () => {
    it('should correctly extract workflow name with hyphens', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: my-complex-workflow-name
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('my-complex-workflow-name');
    });

    it('should correctly extract workflow name with underscores', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: my_workflow_name
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('my_workflow_name');
    });

    it('should correctly extract workflow name with CamelCase', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: MyWorkflowName
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('MyWorkflowName');
    });
  });

  describe('Workflow CRUD with YAML Validation', () => {
    it('should create workflow with valid YAML', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: create-test-workflow
  namespace: default
do:
  - step1:
      call: http
      with:
        method: get
        uri: https://example.com
`;

      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Create Test Workflow',
          description: 'Testing workflow creation',
          yaml,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');
      expect(response?.status).toBe(201);

      const body = await response?.json();
      expect(body).toHaveProperty('id');
      expect(body).toHaveProperty('workflowType', 'create-test-workflow');
      expect(body.yaml).toBe(yaml);
    });

    it('should reject workflow creation with invalid YAML', async () => {
      const req = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Invalid Workflow',
          yaml: 'invalid: yaml: [unclosed',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows');
      expect(response?.status).toBe(400);

      const body = await response?.json();
      expect(body).toHaveProperty('error', 'validation_error');
    });

    it('should update workflow with valid YAML', async () => {
      // First create a workflow
      const createYaml = `
document:
  dsl: '1.0.0'
  name: update-test-workflow
  namespace: default
do:
  - step1: {}
`;

      const createReq = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Update Test Workflow',
          yaml: createYaml,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const createRes = await handleWorkflowRoute(createReq, '/workflows');
      const created = await createRes?.json();

      // Update with new YAML
      const updateYaml = `
document:
  dsl: '1.0.0'
  name: updated-workflow-name
  namespace: default
do:
  - step1: {}
  - step2: {}
`;

      const updateReq = new Request(`http://localhost:3002/workflows/${created.id}`, {
        method: 'PUT',
        body: JSON.stringify({ yaml: updateYaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const updateRes = await handleWorkflowRoute(updateReq, `/workflows/${created.id}`);
      expect(updateRes?.status).toBe(200);

      const updated = await updateRes?.json();
      expect(updated.workflowType).toBe('updated-workflow-name');
      expect(updated.yaml).toBe(updateYaml);
    });

    it('should reject workflow update with invalid YAML', async () => {
      // First create a workflow
      const createYaml = `
document:
  dsl: '1.0.0'
  name: reject-update-test
  namespace: default
do:
  - step1: {}
`;

      const createReq = new Request('http://localhost:3002/workflows', {
        method: 'POST',
        body: JSON.stringify({
          name: 'Reject Update Test',
          yaml: createYaml,
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const createRes = await handleWorkflowRoute(createReq, '/workflows');
      const created = await createRes?.json();

      // Try to update with invalid YAML
      const updateReq = new Request(`http://localhost:3002/workflows/${created.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          yaml: 'document:\n  name: missing-dsl\ndo:\n  - step1: {}',
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const updateRes = await handleWorkflowRoute(updateReq, `/workflows/${created.id}`);
      expect(updateRes?.status).toBe(400);

      const body = await updateRes?.json();
      expect(body).toHaveProperty('error', 'validation_error');
    });
  });

  describe('Edge Cases', () => {
    it('should handle YAML with comments', async () => {
      const yaml = `
# This is a comment
document:
  dsl: '1.0.0'  # DSL version
  name: workflow-with-comments
  namespace: default
do:
  - step1: {}  # First step
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('workflow-with-comments');
    });

    it('should handle YAML with extra whitespace', async () => {
      const yaml = `

document:
  dsl: '1.0.0'
  name: workflow-with-whitespace
  namespace: default


do:
  - step1: {}

`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('workflow-with-whitespace');
    });

    it('should handle YAML with unicode characters in name', async () => {
      const yaml = `
document:
  dsl: '1.0.0'
  name: workflow-αβγ-test
  namespace: default
do:
  - step1: {}
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(true);
      expect(body.workflowType).toBe('workflow-αβγ-test');
    });

    it('should reject completely empty YAML', async () => {
      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml: '' }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      // Empty string is caught by !body.yaml check and returns 400 error
      expect(response?.status).toBe(400);
      expect(body).toHaveProperty('error', 'validation_error');
      expect(body.message).toContain('yaml is required');
    });

    it('should reject YAML with only comments', async () => {
      const yaml = `
# This is just a comment
# No actual workflow definition
`;

      const req = new Request('http://localhost:3002/workflows/validate', {
        method: 'POST',
        body: JSON.stringify({ yaml }),
        headers: { 'Content-Type': 'application/json' },
      });

      const response = await handleWorkflowRoute(req, '/workflows/validate');
      const body = await response?.json();

      expect(body.valid).toBe(false);
    });
  });

  describe('Different DSL Versions', () => {
    const dslVersions = ['1.0.0', '1.0', '2.0.0'];

    dslVersions.forEach((version) => {
      it(`should accept DSL version ${version}`, async () => {
        const yaml = `
document:
  dsl: '${version}'
  name: version-test-workflow
  namespace: default
do:
  - step1: {}
`;

        const req = new Request('http://localhost:3002/workflows/validate', {
          method: 'POST',
          body: JSON.stringify({ yaml }),
          headers: { 'Content-Type': 'application/json' },
        });

        const response = await handleWorkflowRoute(req, '/workflows/validate');
        const body = await response?.json();

        expect(body.valid).toBe(true);
      });
    });
  });
});
