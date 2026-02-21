# Community Help Exchange Platform

A full-stack MERN platform where students can request help, match with helpers, chat in real time, and exchange time credits.

## Features

- JWT authentication (register/login)
- Post and browse open help requests
- Accept requests and manage exchanges
- Real-time messaging with Socket.io
- Review system with ratings and credits
- Seed script for demo data

## Tech Stack

- MongoDB + Mongoose
- Express.js
- React.js (React Router v6)
- Node.js
- Socket.io

## Setup Instructions

### 1. Clone and install dependencies

```bash
cd community-help-exchange

# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 2. Configure environment variables

Create `.env` files based on the samples provided:

**server/.env**
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
PORT=5000
```

**client/.env**
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 3. Run the seed script (optional)

```bash
cd server
npm run seed
```

Creates 3 sample users (password: `password123`) and 5 open requests.

### 4. Start the development servers

In one terminal:

```bash
cd server
npm run dev
```

In another terminal:

```bash
cd client
npm start
```

Client runs on http://localhost:3000 and server runs on http://localhost:5000.

## Usage

1. Register or log in.
2. Post a help request or accept one.
3. Chat in real time during the exchange.
4. Mark exchanges complete and submit reviews to update ratings and credits.
