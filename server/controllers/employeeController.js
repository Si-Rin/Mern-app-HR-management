import bcrypt from 'bcryptjs';
import Employee from '../models/Employee.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import HttpError from '../utils/httpError.js';
import { saveImage } from '../middleware/upload.js';
import { assertSelfOrAdmin } from '../utils/roles.js';

const withDetails = (query) => query.populate('userId', { password: 0 }).populate('department');

const assertDepartment = async (id) => {
    if (id && !(await Department.exists({ _id: id }))) throw new HttpError(400, 'Department not found');
};

export const addEmployee = async (req, res) => {
    const { name, email, password, role, ...details } = req.body;
    await assertDepartment(details.department);
    if (await User.exists({ email })) throw new HttpError(409, 'User already exists');
    if (await Employee.exists({ employeeId: details.employeeId })) {
        throw new HttpError(409, 'Employee ID already exists');
    }

    const user = await User.create({
        name, email, role,
        password: await bcrypt.hash(password, 10),
        profileImage: await saveImage(req.file),
    });
    try {
        await Employee.create({ ...details, userId: user._id });
    } catch (error) {
        await user.deleteOne(); // don't leave a login without an employee record
        throw error;
    }
    res.status(201).json({ success: true, message: 'Employee created successfully' });
};

export const getEmployees = async (req, res) => {
    res.json({ success: true, employees: await withDetails(Employee.find()) });
};

// :id can be an employee id or a user id
export const getEmployee = async (req, res) => {
    const { id } = req.params;
    const employee = (await withDetails(Employee.findById(id)))
        ?? (await withDetails(Employee.findOne({ userId: id })));
    if (!employee) throw new HttpError(404, 'Employee not found');
    assertSelfOrAdmin(req.user, employee.userId?._id);
    res.json({ success: true, employee });
};

export const updateEmployee = async (req, res) => {
    const employee = await Employee.findById(req.params.id);
    if (!employee) throw new HttpError(404, 'Employee not found');
    const user = await User.findById(employee.userId);
    if (!user) throw new HttpError(404, 'User not found');

    const { name, ...details } = req.body;
    await assertDepartment(details.department);

    if (name) user.name = name;
    if (req.file) user.profileImage = await saveImage(req.file);
    await user.save();

    employee.set({ ...details, updatedAt: Date.now() });
    await employee.save();
    res.json({ success: true, message: 'Employee updated successfully' });
};

export const fetchEmployeesByDepId = async (req, res) => {
    const { id } = req.params;
    if (!(await Department.exists({ _id: id }))) throw new HttpError(404, 'Department not found');
    res.json({ success: true, employees: await withDetails(Employee.find({ department: id })) });
};
