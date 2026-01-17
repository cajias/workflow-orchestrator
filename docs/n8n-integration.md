# n8n Integration

This guide shows how to use Claude and Grok in n8n workflows.

## Basic Claude Workflow

### 1. Create a New Workflow

1. Open n8n at `http://localhost:5678`
2. Click **Add workflow**
3. Give it a name like "Claude Chat"

### 2. Add a Manual Trigger

1. Click the **+** button
2. Search for "Manual Trigger"
3. Add it to the canvas

### 3. Add an HTTP Request Node

1. Click **+** after the trigger
2. Search for "HTTP Request"
3. Configure:

| Setting           | Value                                   |
| ----------------- | --------------------------------------- |
| Method            | POST                                    |
| URL               | `http://host.docker.internal:3334/chat` |
| Body Content Type | JSON                                    |
| Specify Body      | Using Fields Below                      |

1. Add body parameters:

| Name   | Value            |
| ------ | ---------------- |
| prompt | `Hello, Claude!` |

### 4. Test the Workflow

1. Click **Test workflow**
2. Check the output in the HTTP Request node

## Using Expressions

n8n expressions let you build dynamic prompts from previous nodes.

### Example: Process User Input

```javascript
{
  {
    $json.userMessage;
  }
}
```

### Example: Combine Multiple Fields

```javascript
Summarize this article:
Title: {{ $json.title }}
Content: {{ $json.content }}
```

### Example: Conditional System Message

```javascript
{
  {
    $json.isExpert ? 'You are a domain expert. Be technical.' : 'Explain simply.';
  }
}
```

## Workflow Examples

### Email Summarizer

Summarize incoming emails using Claude.

```mermaid
graph LR
    A[Email Trigger] --> B[HTTP Request: Claude] --> C[Send Summary Email]
```

HTTP Request configuration:

```json
{
  "prompt": "Summarize this email in 2-3 sentences:\n\nFrom: {{ $json.from }}\nSubject: {{ $json.subject }}\nBody: {{ $json.body }}",
  "systemMessage": "You are an email assistant. Be concise."
}
```

### Slack Bot

Respond to Slack messages with Claude.

```mermaid
graph LR
    A[Slack Trigger] --> B[HTTP Request: Claude] --> C[Slack: Send Message]
```

HTTP Request configuration:

```json
{
  "prompt": "{{ $json.text }}",
  "systemMessage": "You are a helpful Slack bot. Keep responses under 200 words."
}
```

### Content Generator

Generate blog posts with outlines.

```mermaid
graph LR
    A[Manual Trigger] --> B[HTTP Request: Outline] --> C[HTTP Request: Content] --> D[Google Docs]
```

First HTTP Request (outline):

```json
{
  "prompt": "Create an outline for a blog post about: {{ $json.topic }}",
  "systemMessage": "You are a content strategist."
}
```

Second HTTP Request (content):

```json
{
  "prompt": "Write a blog post following this outline:\n\n{{ $json.response }}",
  "systemMessage": "You are a professional blog writer."
}
```

## Grok Integration

For real-time information, use the Grok endpoint.

### HTTP Request Configuration

| Setting           | Value                                   |
| ----------------- | --------------------------------------- |
| Method            | POST                                    |
| URL               | `http://host.docker.internal:3334/grok` |
| Body Content Type | JSON                                    |

### Single Query

```json
{
  "prompt": "What are the latest tech news headlines?"
}
```

### Multi-Turn Conversation

Save the `sessionId` from the first response and include it in subsequent requests:

First request:

```json
{
  "prompt": "What's happening in AI today?"
}
```

Follow-up request (use expression to get previous sessionId):

```json
{
  "prompt": "Tell me more about the first item",
  "sessionId": "{{ $json.sessionId }}"
}
```

## Error Handling

### Using IF Node

Add an IF node after the HTTP Request to check for errors:

**Condition**: `{{ $json.error }}` is not empty

- **True branch**: Handle error (log, notify, retry)
- **False branch**: Continue with response

### Using Try/Catch

Wrap Claude calls in a try/catch pattern:

1. Enable **Continue on Fail** in the HTTP Request node
2. Add an IF node checking `{{ $json.error }}`
3. Route errors to a notification or retry logic

## Best Practices

### 1. Set Appropriate Timeouts

For complex prompts, increase n8n's HTTP Request timeout:

- Default: 300000ms (5 minutes)
- Claude bridge timeout: 120000ms (2 minutes)

### 2. Use System Messages

System messages set context and constraints:

```json
{
  "prompt": "{{ $json.userInput }}",
  "systemMessage": "You are a customer support agent for Acme Corp. Be helpful and professional. Never discuss competitors."
}
```

### 3. Handle Large Responses

Claude's responses can be lengthy. Consider:

- Asking for specific formats (bullet points, JSON)
- Setting word limits in the system message
- Using `outputFormat: "json"` for structured data

### 4. Rate Limiting

The Claude bridge processes one request at a time. For high-volume workflows:

- Add delays between requests
- Batch operations where possible
- Consider parallel workflow executions

## Debugging

### View Raw Response

Add a **Set** node after HTTP Request to inspect the full response:

```javascript
{
  {
    JSON.stringify($json, null, 2);
  }
}
```

### Check Bridge Logs

If running via `npm run up`, bridge logs appear in the terminal.

### Test Endpoint Directly

Use curl to test outside n8n:

```bash
curl -X POST http://localhost:3334/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Test message"}'
```
