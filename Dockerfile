FROM node:22-alpine
COPY app /app
ENV DATA_DIR=/data
VOLUME /data
EXPOSE 8787
CMD ["node", "/app/server.js"]
