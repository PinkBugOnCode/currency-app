# Stage 1: Build Angular app
FROM node:20-alpine AS build

WORKDIR /app

COPY package.json ./
# Use npm install instead of npm ci (no lock file required)
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve with Nginx
FROM nginx:1.25-alpine

COPY --from=build /app/dist/currency-frontend/browser /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
