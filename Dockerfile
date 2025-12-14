FROM oven/bun:alpine

# Install Node.js 20 from official Alpine repository
RUN apk add --no-cache nodejs-current npm

# Install additional tools
RUN apk add --no-cache \
    npm \
    python3 \
    py3-pip \
    git \
    curl \
    && npm config set prefix /usr/local \
    && npm install -g npx

# Install uv using the recommended method for Alpine
RUN apk add --no-cache uv

# Create symlinks for common tools
RUN ln -sf /usr/bin/node /usr/local/bin/node \
    && ln -sf /usr/bin/npm /usr/local/bin/npm \
    && ln -sf /usr/bin/npx /usr/local/bin/npx

WORKDIR /app

COPY package.json bun.lock ./

RUN bun install

COPY . .

RUN bun run build
CMD ["bun", "run", "start"]
