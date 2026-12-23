# Base image
FROM node:24-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package.json and install dependencies
COPY package.json package-lock.json* ./
RUN npm install

# Copy all other project files
COPY . .

# Build the Next.js application for production
RUN npm run build

# Production image
FROM node:24-alpine AS runner
WORKDIR /app

ARG APP_UID=1000
ARG APP_GID=1000

# Set environment to production
ENV NODE_ENV=production
ENV HOME=/tmp
ENV npm_config_cache=/tmp/.npm
ENV BACKUP_DIR=/app/backups
ENV BACKUP_SOURCE_DIR=/host_dasan
ENV BACKUP_HOST_PATH=/home/dspharm/DASAN_Backups
RUN mkdir -p /app/backups

# Copy built files from the builder stage (do NOT bake .env.local or admin scripts into image)
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
RUN mkdir -p /app/.next/cache \
  && chown -R ${APP_UID}:${APP_GID} /app/.next /app/backups \
  && chmod 700 /app/backups

# Run Next.js as non-root user matching host dspharm UID/GID (default 1000:1000)
USER ${APP_UID}:${APP_GID}

# Expose the port Next.js runs on
EXPOSE 3000

# Inject runtime secrets via --env-file or orchestrator environment variables
CMD ["node", "node_modules/next/dist/bin/next", "start"]
