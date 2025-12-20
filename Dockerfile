FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code and frontend
COPY src/ ./src/
COPY public/ ./public/

# Expose port
EXPOSE 8787

# Start the server
CMD ["node", "src/server.js"]
