import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { DB, connectDB } from './db';
import { authenticate } from './middleware/auth';

import authRouter from './routes/auth';
import artworksRouter from './routes/artworks';
import commentsRouter from './routes/comments';
import usersRouter from './routes/users';
import checkoutRouter from './routes/checkout';
import adminRouter from './routes/admin';

// Load environment variables
dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// Enable CORS so backend can accept requests from frontend's port
app.use(cors({
  origin: '*', // Allow all origins for simplicity in production/local setup
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Welcome / Status Route
app.get('/', (req, res) => {
  res.json({ message: 'ArtHub Decoupled Backend API is running successfully!' });
});

// --- REST API Routers Mount ---
app.use('/api/auth', authRouter);
app.use('/api/artworks', artworksRouter);
app.use('/api/artworks/:id/comments', commentsRouter);
app.use('/api/users', usersRouter);
app.use('/api/checkout', checkoutRouter);
app.use('/api/admin', adminRouter);

// General Transactions lookup (For profile user history & dashboard tables)
app.get('/api/transactions', authenticate, async (req: any, res) => {
  res.json(await DB.getTransactions());
});

async function startServer() {
  // Connect to MongoDB
  await connectDB();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server is running on port ${PORT}`);
  });
}

startServer();
