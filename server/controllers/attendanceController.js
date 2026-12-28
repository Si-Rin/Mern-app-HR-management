import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';
import HttpError from '../utils/httpError.js';

const today = () => new Date().toISOString().split('T')[0];
// Never populate the password hash.
const withEmployee = {
    path: 'employeeId',
    populate: [{ path: 'department' }, { path: 'userId', select: 'name email' }],
};

export const getAttendance = async (req, res) => {
    const attendance = await Attendance.find({ date: today() }).populate(withEmployee);
    res.json({ success: true, attendance });
};

export const updateAttendance = async (req, res) => {
    const employee = await Employee.findOne({ employeeId: req.params.employeeId });
    if (!employee) throw new HttpError(404, 'Employee not found');
    const attendance = await Attendance.findOneAndUpdate(
        { employeeId: employee._id, date: today() },
        { status: req.body.status },
        { returnDocument: 'after', upsert: true, runValidators: true },
    );
    res.json({ success: true, attendance });
};

export const attendanceReport = async (req, res) => {
    const date = typeof req.query.date === 'string' ? req.query.date : today();
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 3, 1), 100);
    const skip = Math.max(parseInt(req.query.skip, 10) || 0, 0);

    const records = await Attendance.find({ date }).sort({ _id: 1 }).skip(skip).limit(limit).populate(withEmployee);
    const report = records
        .filter((record) => record.employeeId?.department)
        .map((record) => ({
            employeeId: record.employeeId.employeeId,
            employeeName: record.employeeId.userId?.name ?? 'Unknown',
            dep_name: record.employeeId.department.dep_name,
            date: record.date,
            status: record.status,
        }));

    res.json({ success: true, report });
};
