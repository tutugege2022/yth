FROM 11.11.174.85:28086/cnpcrd/nginx:1.15.7

COPY dist/index.html /usr/share/nginx/html/
COPY dist/ /usr/share/nginx/html/

# Modify default service port
RUN sed -i 's/listen       80/listen       8080/g' /etc/nginx/conf.d/default.conf

WORKDIR /usr/share/nginx/html/
EXPOSE 8080 443
