FROM node:22-alpine AS build
WORKDIR /app
COPY package.json angular.json tsconfig.json tsconfig.app.json vitest.config.ts ./
RUN npm install
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/frontend-angular/browser /usr/share/nginx/html
EXPOSE 80
