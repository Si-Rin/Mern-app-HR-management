import express from 'express';
import Salary from '../models/Salary.js';
import Employee from '../models/Employee.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';
import HttpError from '../utils/httpError.js';
import { ADMIN_ROLES, assertSelfOrAdmin } from '../utils/roles.js';

const router = express.Router();
router.use(verifyUser);

router.post('/add', requireRole(...ADMIN_ROLES), validate(schemas.salary), async (req, res) => {
    const { employeeId, basicSalary, allowances, deductions, payDate } = req.body;
    if (!(await Employee.exists({ _id: employeeId }))) throw new HttpError(404, 'Employee not found');
    const netSalary = basicSalary + allowances - deductions; // computed here, not by the client
    if (netSalary < 0) throw new HttpError(400, 'Deductions exceed salary plus allowances');
    if (await Salary.exists({ employeeId, payDate })) {
        throw new HttpError(409, 'A salary is already recorded for this employee and date');
    }
    res.status(201).json({ success: true, salary: await Salary.create({ ...req.body, netSalary }) });
});

// :id can be an employee id or a user id
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    const employee = (await Employee.findById(id)) ?? (await Employee.findOne({ userId: id }));
    assertSelfOrAdmin(req.user, employee?.userId ?? id);
    const salaries = employee ? await Salary.find({ employeeId: employee._id }).sort({ payDate: -1 }) : [];
    res.json({ success: true, salaries });
});

export default router;
