# monster.work App surface — the hosted SPA (ADR-0018: one codebase, two shapes).
# Builds the adapter-static output and serves it with nginx. The SPA talks to the
# operator's LOCAL server (http://127.0.0.1:47190) with the pairing token (ADR-0017);
# nothing stateful lives here — the API never leaves loopback (fail closed).
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# The local server the hosted SPA calls, baked at build time (vite reads $PUBLIC_API_ORIGIN).
ARG PUBLIC_API_ORIGIN=http://127.0.0.1:47190
ENV PUBLIC_API_ORIGIN=$PUBLIC_API_ORIGIN
# The self-hosted Geist + Geist Mono fonts (OFL-1.1, from @fontsource-variable) ride in the client
# bundle: Vite hashes the woff2 files into build/client/_app/immutable/assets/, which this image copies
# wholesale and adapter-node serves as-is — so nginx's immutable /_app/ rule already covers them.
RUN ADAPTER=static npm run build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
