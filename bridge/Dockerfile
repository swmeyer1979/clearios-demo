FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev || npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm install typescript --no-save && npx tsc -p .
EXPOSE 8787
CMD ["node", "dist/server.js"]
