import express from 'express';
import { addEmployee, getEmployees, getEmployee, updateEmployee, fetchEmployeesByDepId } from '../controllers/employeeController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { uploadImage } from '../middleware/upload.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
const admin = requireRole(...ADMIN_ROLES);
router.use(verifyUser);

router.get('/', admin, getEmployees);
router.post('/add', admin, uploadImage('image'), validate(schemas.addEmployee), addEmployee);
router.get('/:id', getEmployee); // ownership checked in the controller
router.put('/:id', admin, uploadImage('image'), validate(schemas.updateEmployee), updateEmployee);
router.get('/department/:id', admin, fetchEmployeesByDepId);

export default router;
