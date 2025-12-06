# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy workspace config files
COPY tsconfig.base.json ./
COPY package*.json ./

# Copy web app
COPY apps/web ./apps/web

# Install dependencies
WORKDIR /app/apps/web
RUN npm ci

# Build the application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built assets from builder
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html

# Copy nginx configuration
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
