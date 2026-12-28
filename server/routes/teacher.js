import express from 'express';
import { addTeacher, getTeachers, getTeacher, updateTeacher, deleteTeacher } from '../controllers/teacherController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import { uploadImage } from '../middleware/upload.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
const admin = requireRole(...ADMIN_ROLES);
router.use(verifyUser);

router.get('/', admin, getTeachers);
router.post('/add', admin, uploadImage('profileImage'), validate(schemas.addTeacher), addTeacher);
router.get('/:id', getTeacher); // ownership checked in the controller
router.put('/:id', admin, uploadImage('profileImage'), validate(schemas.updateTeacher), updateTeacher);
router.delete('/:id', admin, deleteTeacher);

export default router;
