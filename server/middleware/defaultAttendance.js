import Attendance from '../models/Attendance.js';
import Employee from '../models/Employee.js';

// Make sure every employee has a row for today, including those added after the first visit.
const defaultAttendance = async (req, res, next) => {
    const date = new Date().toISOString().split('T')[0];
    const employees = await Employee.find({}, '_id');
    if (employees.length) {
        await Attendance.bulkWrite(employees.map(({ _id }) => ({
            updateOne: {
                filter: { date, employeeId: _id },
                update: { $setOnInsert: { status: null } },
                upsert: true,
            },
        })));
    }
    next();
};

export default defaultAttendance;
