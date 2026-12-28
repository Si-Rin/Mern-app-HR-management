import express from 'express';
import Employee from '../models/Employee.js';
import Teacher from '../models/Teacher.js';
import Course from '../models/Course.js';
import Leave from '../models/Leave.js';
import Salary from '../models/Salary.js';
import Attendance from '../models/Attendance.js';
import verifyUser from '../middleware/authMiddleware.js';
import { isAdmin } from '../utils/roles.js';

const router = express.Router();

const adminStats = async () => {
    const date = new Date().toISOString().split('T')[0];
    const [employees, teachers, pending, today, recent] = await Promise.all([
        Employee.countDocuments(),
        Teacher.countDocuments(),
        Leave.countDocuments({ status: 'Pending' }),
        Attendance.find({ date }, 'status'),
        Leave.find({ status: 'Pending' }).sort({ appliedAt: -1 }).limit(5)
            .populate({ path: 'employeeId', populate: { path: 'userId', select: 'name' } })
            .populate({ path: 'teacherId', populate: { path: 'userId', select: 'name' } }),
    ]);
    const count = (status) => today.filter((a) => a.status?.toLowerCase() === status).length;
    return {
        employees, teachers, pending,
        attendance: { present: count('present'), absent: count('absent'), sick: count('sick'), leave: count('leave') },
        recentLeaves: recent.map((l) => ({
            _id: l._id,
            name: (l.employeeId ?? l.teacherId)?.userId?.name ?? 'Unknown',
            type: l.leaveType,
            startDate: l.startDate,
            endDate: l.endDate,
        })),
    };
};

const myStats = async (user) => {
    const employee = await Employee.findOne({ userId: user._id });
    const teacher = employee ? null : await Teacher.findOne({ userId: user._id });
    const owner = employee ? { employeeId: employee._id } : teacher && { teacherId: teacher._id };
    const count = (status) => (owner ? Leave.countDocuments({ ...owner, status }) : 0);
    const [pending, approved, salary, courses] = await Promise.all([
        count('Pending'),
        count('Approved'),
        employee ? Salary.findOne({ employeeId: employee._id }).sort({ payDate: -1 }) : null,
        teacher ? Course.countDocuments({ department: teacher.department }) : null,
    ]);
    return { pending, approved, lastNetSalary: salary?.netSalary ?? null, courses };
};

router.get('/', verifyUser, async (req, res) => {
    const stats = isAdmin(req.user) ? await adminStats() : await myStats(req.user);
    res.json({ success: true, stats });
});

export default router;
