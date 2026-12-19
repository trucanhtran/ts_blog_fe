# syntax=docker/dockerfile:1
# Local dev only
FROM node:22-alpine

WORKDIR /app
COPY package.json package-lock.json* ./
# The generated API client (@ts-blog/api-client) is installed from vendor/*.tgz.
COPY vendor ./vendor
RUN --mount=type=cache,target=/root/.npm \
    npm install

EXPOSE 3001
CMD ["npm", "run", "dev:no-turbopack"]
