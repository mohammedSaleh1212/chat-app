import express from 'express'
import authRoutes from './routes/auth.route.js'
import messageRoutes from './routes/message.route.js'
import userRoutes from './routes/user.route.js'
import dotenv from 'dotenv'
import { connectDB } from './lib/db.js'
import cookieParser from 'cookie-parser'
import cors from 'cors'
dotenv.config()

import { app, server } from './socket/index.js'  
const PORT = process.env.PORT




app.use(express.json());
app.use(cookieParser())

const allowedOrigins = ['http://localhost:5173', 'http://192.168.1.13:5173', 'https://panel.betacortex.net.com'];

const corsOptions = {
  origin: (origin, callback) => {
    // Check if the origin is in the allowedOrigins list or if it’s undefined (like for some tools or servers)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow credentials (cookies) to be sent
};

app.use(cors(corsOptions));

app.use('/uploads', express.static('uploads'));//serve image statically

app.use('/api/auth', authRoutes);
app.use('/api/message', messageRoutes);
app.use('/api/user', userRoutes);




server.listen(PORT, () => {
  console.log(`listening on port ${PORT}`)
  connectDB()
})
