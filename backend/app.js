import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRouter from './routes/auth.routes.js';
import teacherRouter from './routes/teacher.routes.js';
import departmentRouter from './routes/department.routes.js';
import roomRouter from './routes/room.routes.js';
import examRouter from './routes/exam.routes.js';
import assignmentRouter from './routes/assignment.routes.js';
import dashboardRouter from './routes/dashboard.routes.js';
import leaveRouter from './routes/leave.routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { AppError } from './utilities/appError.js';
import { logger } from './utilities/logger.js';

const app = express();

// Set security HTTP headers
app.use(helmet());

// Enable CORS
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
};
app.use(cors(corsOptions));

// Development logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev', {
    stream: { write: (message) => logger.info(message.trim()) }
  }));
}

// Body parser, reading data from body into req.body
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Static uploads folder placeholder
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/teachers', teacherRouter);
app.use('/api/v1/departments', departmentRouter);
app.use('/api/v1/rooms', roomRouter);
app.use('/api/v1/exams', examRouter);
app.use('/api/v1/assignments', assignmentRouter);
app.use('/api/v1/dashboard', dashboardRouter);
app.use('/api/v1/leaves', leaveRouter);

// Handle unhandled routes
app.all('*', (req, res, next) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Centralized error handling middleware
app.use(errorHandler);

export default app;
