FROM node:20-alpine

WORKDIR /app

# Install Docker CLI for MCP integration
# This allows the API to run `docker mcp` commands
RUN apk add --no-cache docker-cli

# Copy package files
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci

# Copy source code
COPY src/ ./src/
COPY tsconfig.json ./

# Expose port
EXPOSE 3002

# Run the server
CMD ["npx", "tsx", "src/server.ts"]
