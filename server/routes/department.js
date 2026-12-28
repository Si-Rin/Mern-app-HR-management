import express from 'express';
import { addDepartment, getDepartments, updateDepartment, getDepartment, deleteDepartment } from '../controllers/departmentController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
const admin = requireRole(...ADMIN_ROLES);
router.use(verifyUser);

router.get('/', getDepartments);
router.post('/add', admin, validate(schemas.department), addDepartment);
router.get('/:id', getDepartment);
router.put('/:id', admin, validate(schemas.department), updateDepartment);
router.delete('/:id', admin, deleteDepartment);

export default router;
