import express from 'express';
import { addLeave, getLeave, getLeaves, getLeaveDetail, updateLeave } from '../controllers/leaveController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
const admin = requireRole(...ADMIN_ROLES);
router.use(verifyUser);

router.post('/add', validate(schemas.addLeave), addLeave); // always for the logged-in user
router.get('/', admin, getLeaves);
router.get('/detail/:id', getLeaveDetail); // ownership checked in the controller
router.get('/:id', getLeave); // ownership checked in the controller
router.put('/:id', admin, validate(schemas.updateLeave), updateLeave);

export default router;
