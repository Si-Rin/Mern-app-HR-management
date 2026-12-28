import Department from '../models/Department.js';
import HttpError from '../utils/httpError.js';

const findDepartment = async (id) => {
    const department = await Department.findById(id);
    if (!department) throw new HttpError(404, 'Department not found');
    return department;
};

export const getDepartments = async (req, res) => {
    res.json({ success: true, departments: await Department.find() });
};

export const addDepartment = async (req, res) => {
    res.status(201).json({ success: true, department: await Department.create(req.body) });
};

export const getDepartment = async (req, res) => {
    res.json({ success: true, department: await findDepartment(req.params.id) });
};

export const updateDepartment = async (req, res) => {
    const department = await findDepartment(req.params.id);
    department.set({ ...req.body, updatedAt: Date.now() });
    await department.save();
    res.json({ success: true, updateDep: department });
};

export const deleteDepartment = async (req, res) => {
    const department = await findDepartment(req.params.id);
    await department.deleteOne();
    res.json({ success: true, deleteDep: department });
};
