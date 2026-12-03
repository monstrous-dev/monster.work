# The Doorway — monster.work's static front page. Any static host can serve site/index.html;
# this image is the zero-effort way: nginx, SPA fallback (one page, deep links resolve), and a
# container-level /healthz for the host's own liveness check.
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html

EXPOSE 80
