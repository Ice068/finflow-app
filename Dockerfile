FROM node:24-slim

WORKDIR /app

# Install dependencies first for Docker layer caching
COPY package.json package-lock.json ./
RUN npm ci

# Copy application source and build production frontend
COPY . .
RUN npm run build

# Ensure persistent SQLite data directory exists
RUN mkdir -p /app/data

ENV NODE_ENV=production
ENV DATA_DIR=/app/data
ENV PORT=3001

EXPOSE 3001

CMD ["npm", "start"]
