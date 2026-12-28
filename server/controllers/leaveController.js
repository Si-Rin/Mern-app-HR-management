import Leave from '../models/Leave.js';
import Employee from '../models/Employee.js';
import Teacher from '../models/Teacher.js';
import HttpError from '../utils/httpError.js';
import { assertSelfOrAdmin } from '../utils/roles.js';

// A leave belongs to either an employee or a teacher.
const ownerQuery = (field, record) => ({ [field === 'teacher' ? 'teacherId' : 'employeeId']: record._id });

const findOwner = async (query) => {
    const employee = await Employee.findOne(query);
    if (employee) return { type: 'employee', record: employee };
    const teacher = await Teacher.findOne(query);
    return teacher ? { type: 'teacher', record: teacher } : null;
};

const populateOwner = (path, userFields) => ({
    path,
    populate: [
        { path: 'department', select: 'dep_name' },
        { path: 'userId', select: userFields },
    ],
});

const withOwners = (query, userFields) => query
    .populate(populateOwner('employeeId', userFields))
    .populate(populateOwner('teacherId', userFields));

// Teacher leaves are returned in the same shape as employee leaves, so the admin screens work for both.
const present = (leave) => {
    const { teacherId: teacher, ...data } = leave.toObject();
    if (teacher) {
        data.employeeId = {
            _id: teacher._id,
            employeeId: teacher.teacherId,
            userId: teacher.userId,
            department: teacher.department,
        };
    }
    return data;
};

export const addLeave = async (req, res) => {
    const owner = await findOwner({ userId: req.user._id });
    if (!owner) throw new HttpError(404, 'No employee or teacher record found');
    await Leave.create({ ...req.body, ...ownerQuery(owner.type, owner.record) });
    res.status(201).json({ success: true });
};

// :id can be a user, employee or teacher id
export const getLeave = async (req, res) => {
    const { id } = req.params;
    const owner = await findOwner({ $or: [{ _id: id }, { userId: id }] });
    assertSelfOrAdmin(req.user, owner?.record.userId ?? id);
    const leaves = owner ? await Leave.find(ownerQuery(owner.type, owner.record)) : [];
    res.json({ success: true, leaves });
};

export const getLeaves = async (req, res) => {
    const leaves = await withOwners(Leave.find(), 'name');
    res.json({ success: true, leaves: leaves.map(present) });
};

export const getLeaveDetail = async (req, res) => {
    const leave = await withOwners(Leave.findById(req.params.id), 'name profileImage');
    if (!leave) throw new HttpError(404, 'Leave not found');
    const data = present(leave);
    assertSelfOrAdmin(req.user, data.employeeId?.userId?._id);
    res.json({ success: true, leave: data });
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
