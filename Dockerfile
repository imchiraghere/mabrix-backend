FROM node:22-slim

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5001

CMD ["sh", "-c", "npx sequelize db:migrate && node seeders/seed-local-admin.js && npm start"]
