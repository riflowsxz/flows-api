FROM node:20-slim

ENV NODE_ENV=production
ENV PYTHON=python3

WORKDIR /app

COPY package*.json ./

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

RUN npm install --omit=dev && npm cache clean --force

COPY . .

ENV PORT=7860

EXPOSE 7860

CMD ["npm", "start"]
