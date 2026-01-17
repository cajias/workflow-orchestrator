# API Reference

The Claude Bridge exposes HTTP endpoints for interacting with Claude CLI and Grok
via browser automation.

**Base URL**: `http://localhost:3334` (from host) or `http://host.docker.internal:3334`
(from n8n Docker)

## Endpoints

### Health Check

Check if the bridge is running.

```http
GET /health
```

#### Response

```json
{
  "status": "healthy",
  "service": "claude-bridge"
}
```

---

### Chat

Send a message to Claude via the CLI.

```http
POST /chat
```

#### Request Body

| Field           | Type   | Required | Description                             |
| --------------- | ------ | -------- | --------------------------------------- |
| `prompt`        | string | Yes      | The message to send to Claude           |
| `systemMessage` | string | No       | System prompt prepended to the message  |
| `model`         | string | No       | Model to use (default: `sonnet`)        |
| `outputFormat`  | string | No       | Set to `json` for JSON output           |
| `maxTurns`      | number | No       | Maximum conversation turns (default: 1) |

#### Example Request

```bash
curl -X POST http://localhost:3334/chat \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What is the capital of France?",
    "systemMessage": "You are a geography expert. Be concise."
  }'
```

#### Response

```json
{
  "response": "The capital of France is Paris.",
  "model": "sonnet",
  "stderr": null
}
```

#### Error Response

```json
{
  "error": "prompt is required"
}
```

#### Status Codes

| Code | Description                                    |
| ---- | ---------------------------------------------- |
| 200  | Success                                        |
| 400  | Invalid request (missing prompt, invalid JSON) |
| 413  | Request body too large (max 1MB)               |
| 500  | Claude CLI error or timeout                    |

---

### Grok

Send a message to Grok via Chrome browser automation.

```http
POST /grok
```

#### Request Body

| Field       | Type   | Required | Description                                           |
| ----------- | ------ | -------- | ----------------------------------------------------- |
| `prompt`    | string | Yes      | The message to send to Grok                           |
| `sessionId` | string | No       | Continue an existing conversation                     |
| `timeout`   | number | No       | Request timeout in ms (10000-600000, default: 180000) |

#### Example Request - New Conversation

```bash
curl -X POST http://localhost:3334/grok \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "What are the latest news headlines?"
  }'
```

#### Response

```json
{
  "response": "Here are today's top headlines...",
  "sessionId": "grok_1705432100000_abc123",
  "url": "https://grok.com",
  "isNewSession": true
}
```

#### Example Request - Continue Conversation

```bash
curl -X POST http://localhost:3334/grok \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Tell me more about the first headline",
    "sessionId": "grok_1705432100000_abc123"
  }'
```

#### Response (Continued)

```json
{
  "response": "The first headline is about...",
  "sessionId": "grok_1705432100000_abc123",
  "url": "https://grok.com",
  "isNewSession": false
}
```

#### Status Codes

| Code | Description                                    |
| ---- | ---------------------------------------------- |
| 200  | Success                                        |
| 400  | Invalid request (missing prompt, invalid JSON) |
| 413  | Request body too large (max 1MB)               |
| 500  | Chrome automation error or timeout             |

---

### List Grok Sessions

Get all active Grok sessions.

```http
GET /grok/sessions
```

#### Response

```json
{
  "sessions": [
    {
      "sessionId": "grok_1705432100000_abc123",
      "url": "https://grok.com",
      "createdAt": "2024-01-16T20:00:00.000Z",
      "lastUsed": "2024-01-16T20:05:00.000Z"
    }
  ],
  "count": 1
}
```

Sessions expire after 1 hour of inactivity and are automatically cleaned up.

---

## Configuration

### Environment Variables

| Variable                  | Default    | Description                         |
| ------------------------- | ---------- | ----------------------------------- |
| `BRIDGE_PORT`             | 3334       | Port the bridge listens on          |
| `CLAUDE_PATH`             | `claude`   | Path to Claude CLI executable       |
| `CLAUDE_CODE_OAUTH_TOKEN` | (required) | Authentication token for Claude CLI |

### Limits

| Limit                  | Value       |
| ---------------------- | ----------- |
| Max request body       | 1 MB        |
| Chat timeout           | 120 seconds |
| Grok timeout (default) | 180 seconds |
| Grok timeout (min)     | 10 seconds  |
| Grok timeout (max)     | 600 seconds |
| Session expiry         | 1 hour      |

## Error Handling

All errors return JSON with an `error` field:

```json
{
  "error": "Description of what went wrong"
}
```

Common errors:

| Error                              | Cause                           |
| ---------------------------------- | ------------------------------- |
| `prompt is required`               | Missing or empty prompt field   |
| `Invalid JSON in request body`     | Malformed JSON                  |
| `Request body too large (max 1MB)` | Body exceeds size limit         |
| `Claude CLI timeout`               | CLI didn't respond in time      |
| `Claude exited with code N`        | CLI returned an error           |
| `Failed to spawn claude`           | CLI not found or not executable |

## CORS

The bridge sets the following CORS headers on all responses:

```text
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: POST, GET, OPTIONS
Access-Control-Allow-Headers: Content-Type
```

OPTIONS requests receive a 204 response for preflight handling.
