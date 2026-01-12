FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy project files
COPY . .

# Build the Next.js app
RUN npm run build

# Expose port 8080 (Zeabur default)
EXPOSE 8080

# Start the application on port 8080
CMD ["npm", "run", "start"]
