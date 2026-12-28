import express from 'express';
import { getAttendance, updateAttendance, attendanceReport } from '../controllers/attendanceController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import defaultAttendance from '../middleware/defaultAttendance.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
router.use(verifyUser, requireRole(...ADMIN_ROLES));

router.get('/', defaultAttendance, getAttendance);
router.put('/update/:employeeId', validate(schemas.updateAttendance), updateAttendance);
router.get('/report', attendanceReport);

export default router;
