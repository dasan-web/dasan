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

# Set environment to production
ENV NODE_ENV=production
ENV BACKUP_DIR=/app/backups
ENV BACKUP_SOURCE_DIR=/host_dasan
ENV BACKUP_HOST_PATH=/home/dspharm/DASAN_Backups
RUN mkdir -p /app/backups

# Copy built files from the builder stage (do NOT bake .env.local or admin scripts into image)
COPY --from=builder --chown=node:node /app/package.json ./
COPY --from=builder --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/.next ./.next
COPY --from=builder --chown=node:node /app/public ./public
RUN chown -R node:node /app/backups && chmod 700 /app/backups

# Run Next.js as non-root user (UID 1000)
USER node

# Expose the port Next.js runs on
EXPOSE 3000

# Inject runtime secrets via --env-file or orchestrator environment variables
CMD ["npm", "run", "start"]
