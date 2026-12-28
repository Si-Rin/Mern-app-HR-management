import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import HttpError from '../utils/httpError.js';
import { assertSelfOrAdmin } from '../utils/roles.js';

const populateEmployee = (userFields) => ({
    path: 'employeeId',
    populate: [
        { path: 'department', select: 'dep_name' },
        { path: 'userId', select: userFields },
    ],
});

export const addLeave = async (req, res) => {
    const employee = await Employee.findOne({ userId: req.user._id });
    if (!employee) throw new HttpError(404, 'Employee not found');
    await Leave.create({ ...req.body, employeeId: employee._id });
    res.status(201).json({ success: true });
};

// :id can be an employee id or a user id
export const getLeave = async (req, res) => {
    const { id } = req.params;
    const employee = (await Employee.findById(id)) ?? (await Employee.findOne({ userId: id }));
    assertSelfOrAdmin(req.user, employee?.userId ?? id);
    const leaves = employee ? await Leave.find({ employeeId: employee._id }) : [];
    res.json({ success: true, leaves });
};

export const getLeaves = async (req, res) => {
    res.json({ success: true, leaves: await Leave.find().populate(populateEmployee('name')) });
};

export const getLeaveDetail = async (req, res) => {
    const leave = await Leave.findById(req.params.id).populate(populateEmployee('name profileImage'));
    if (!leave) throw new HttpError(404, 'Leave not found');
    assertSelfOrAdmin(req.user, leave.employeeId?.userId?._id);
    res.json({ success: true, leave });
};

export const updateLeave = async (req, res) => {
    const leave = await Leave.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status, updatedAt: Date.now() },
        { returnDocument: 'after', runValidators: true },
    );
    if (!leave) throw new HttpError(404, 'Leave not found');
    res.json({ success: true, leave });
};
