# Stage 1: Build static assets with Node.js
FROM node:20-alpine AS build

WORKDIR /app

# Copy dependency specifications
COPY package*.json ./
RUN npm install --legacy-peer-deps

# Copy source code and build production assets
COPY . .
RUN npm run build

# Stage 2: Serve production assets via hardened Nginx reverse proxy
FROM nginx:1.27-alpine AS production

# Remove default nginx static assets and config
RUN rm -rf /usr/share/nginx/html/* /etc/nginx/conf.d/default.conf

# Copy compiled static distribution from builder stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy custom Nginx configuration supporting React Router SPA fallback and /api reverse proxy
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

# Health check targeting the proxied /health endpoint
HEALTHCHECK --interval=20s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health || exit 1

CMD ["nginx", "-g", "daemon off;"]
