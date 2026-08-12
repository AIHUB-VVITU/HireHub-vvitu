# Frontend Dockerfile for HireHub (Vite React → Nginx)
# Build context must be the repo root (HireHub-vvitu/) so docs/ can be copied in.
FROM node:22-alpine AS build
WORKDIR /app

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend/ ./
COPY docs/ ./docs/

# Leave empty for same-origin API calls through nginx (/api, /auth, /queries → backend).
ARG VITE_API_URL=
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

FROM nginx:alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
