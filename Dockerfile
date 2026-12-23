FROM node:22-alpine

WORKDIR /app

COPY package.json ./package.json
COPY package-lock.json ./package-lock.json


RUN npm install --omit=dev

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
