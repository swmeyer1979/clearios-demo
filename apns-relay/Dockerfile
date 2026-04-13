FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=optional || npm install
COPY tsconfig.json ./
COPY src ./src
RUN npm install typescript --no-save && npx tsc -p .
EXPOSE 8788
CMD ["node", "dist/relay.js"]
