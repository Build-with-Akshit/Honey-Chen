FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY . .

ENV NODE_ENV=production
ENV PORT=8080
ENV API_ENDPOINT=https://honey-chan.vercel.app/api/iot/readings
ENV IOT_DEVICE_KEY=dev-only-iot-device-key
ENV INTERVAL_MS=25000

EXPOSE 8080

CMD ["npm", "start"]
