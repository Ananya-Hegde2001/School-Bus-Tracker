FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* yarn.lock* ./
RUN npm install --production --legacy-peer-deps || yarn install --production
COPY . .
EXPOSE 4000
CMD ["node", "src/server.js"]
