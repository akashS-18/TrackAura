import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db';
import { errorMiddleware } from './middlewares/error.middleware';
import { startNotificationScheduler } from './services/notification-scheduler.service';

// Routes
import authRoutes from './routes/auth.routes';
import categoryRoutes from './routes/category.routes';
import habitRoutes from './routes/habit.routes';
import analyticsRoutes from './routes/analytics.routes';
import reportRoutes from './routes/report.routes';
import aiRoutes from './routes/ai.routes';
import notificationRoutes from './routes/notification.routes';
import badgeRoutes from './routes/badge.routes';
import focusRoutes from './routes/focus.routes';
import socialRoutes from './routes/social.routes';
import goalRoutes from './routes/goal.routes';
import challengeRoutes from './routes/challenge.routes';

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', message: 'TrackAura API is running 🌸' });
});

app.get('/', (_req, res) => {
  res.json({ 
    message: 'TrackAura Backend API is running! 🌸',
    instruction: 'Please access the frontend UI at http://localhost:3000'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/badges', badgeRoutes);
app.use('/api/focus', focusRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/challenges', challengeRoutes);

// Global error handler (must be last)
app.use(errorMiddleware);

app.listen(PORT, () => {
  console.log(`🚀 TrackAura API server running on http://localhost:${PORT}`);
  // Start AI smart notification loop
  startNotificationScheduler();
});

export default app;
