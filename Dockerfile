# Site estático servido por nginx — mesmo conteúdo que vai para o GitHub Pages.
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html config.js /usr/share/nginx/html/
COPY assets /usr/share/nginx/html/assets
EXPOSE 80
