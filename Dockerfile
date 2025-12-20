FROM node:lts-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY src/ ./src/
COPY public/ ./public/

EXPOSE 8081

CMD ["node", "src/server.js"]
