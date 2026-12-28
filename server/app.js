import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRouter from './routes/auth.js';
import departmentRouter from './routes/department.js';
import employeeRouter from './routes/employee.js';
import leaveRouter from './routes/leave.js';
import settingRouter from './routes/setting.js';
import attendanceRouter from './routes/attendance.js';
import teacherRouter from './routes/teacher.js';
import courseRouter from './routes/course.js';
import salaryRouter from './routes/salary.js';
import dashboardRouter from './routes/dashboard.js';
import timetableRouter from './routes/timetable.js';
import { UPLOAD_DIR } from './middleware/upload.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

export default function createApp() {
    const app = express();
    const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
        .split(',')
        .map((origin) => origin.trim());

    app.disable('x-powered-by');
    app.use(cors({ origin: origins }));
    app.use(express.json({ limit: '100kb' }));
    app.use('/uploads', express.static(UPLOAD_DIR, {
        setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
    }));

    app.get('/api/health', (req, res) => {
        const up = mongoose.connection.readyState === 1;
        res.status(up ? 200 : 503).json({ success: up });
    });
    app.use('/api/auth', authRouter);
    app.use('/api/department', departmentRouter);
    app.use('/api/employee', employeeRouter);
    app.use('/api/leave', leaveRouter);
    app.use('/api/teachers', teacherRouter);
    app.use('/api/courses', courseRouter);
    app.use('/api/setting', settingRouter);
    app.use('/api/attendance', attendanceRouter);

    app.use('/api/salary', salaryRouter);

    app.use('/api/dashboard', dashboardRouter);

    app.use('/api/timetable', timetableRouter);

    app.use(notFound);
    app.use(errorHandler);
    return app;
}
