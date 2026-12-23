# Run behind the group's HTTPS reverse proxy. Supply PUBLIC_ORIGIN at runtime.
FROM node:22-alpine
WORKDIR /opt/cleanup
COPY --chown=node:node serve.cjs Cleanup-on-Lap-Three.html ./
ENV NODE_ENV=production PORT=8053 BIND_ADDRESS=0.0.0.0
USER node
EXPOSE 8053
CMD ["node","serve.cjs"]
