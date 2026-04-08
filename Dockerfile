# Build stage
FROM node:20-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY --from=builder /app/dist ./dist
# Inclusión del archivo excel en la imagen para la ingesta inicial
COPY 00-2025-wifi_gratuito_en_cdmx.xlsx ./00-2025-wifi_gratuito_en_cdmx.xlsx

EXPOSE 3000
CMD ["node", "dist/index.js"]
