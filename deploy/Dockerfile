# Shared by apps/web and apps/admin; the build context selects the app.
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
ARG PUBLIC_APPWRITE_ENDPOINT
ARG PUBLIC_APPWRITE_PROJECT_ID
ARG PUBLIC_APPWRITE_DATABASE_ID
ARG PUBLIC_APPWRITE_STORAGE_ID
RUN npx svelte-kit sync && npm run build && npm prune --omit=dev --ignore-scripts

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/build ./build
USER node
EXPOSE 3000
CMD ["node", "build"]
