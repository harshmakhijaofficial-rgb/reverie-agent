FROM node:24-bookworm-slim
WORKDIR /srv/reverie
COPY --chown=node:node web/ ./web/
COPY --chown=node:node tools/ ./tools/
USER node
ENV PORT=4173
EXPOSE 4173
CMD ["node","tools/serve.mjs","--container"]
