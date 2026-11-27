# Stage 1: Install production dependencies
FROM node:22-alpine AS deps
WORKDIR /app

COPY package.json package-lock.json* ./
COPY prisma ./prisma
RUN npm ci --omit=dev && npx prisma generate

# Stage 2: Minimal non-root runtime image
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Copy node_modules (including generated Prisma client) and application source
COPY --from=deps /app/node_modules ./node_modules
COPY package.json ./
COPY prisma ./prisma
COPY src ./src

# Create local uploads directory owned by non-root `node` user
RUN mkdir -p uploads/public/avatars uploads/public/gigs uploads/private/deliverables \
  && chown -R node:node /app

USER node

EXPOSE 8080

CMD ["node", "src/server.js"]
