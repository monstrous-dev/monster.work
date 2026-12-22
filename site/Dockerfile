# The Doorway — monster.work's static front page. Any static host can serve site/index.html;
# this image is the zero-effort way: nginx, SPA fallback (one page, deep links resolve), and a
# container-level /healthz for the host's own liveness check.
FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/index.html
# The autoplaying landing demo (ui-demo recording) — served beside the page it loops on.
COPY demo/ /usr/share/nginx/html/demo/
# The self-hosted fonts — Geist + Geist Mono (SIL OFL 1.1; the licence files ship beside them).
COPY fonts/ /usr/share/nginx/html/fonts/

EXPOSE 80
