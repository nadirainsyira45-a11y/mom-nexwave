FROM node:24-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .
RUN mkdir -p /app/uploads && chmod -R 777 /app

EXPOSE 3000

CMD ["npm", "start"]
