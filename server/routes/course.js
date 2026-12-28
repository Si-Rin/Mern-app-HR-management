import express from 'express';
import { getCourses, getCourse, addCourse, updateCourse, deleteCourse } from '../controllers/courseController.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';
import { ADMIN_ROLES } from '../utils/roles.js';

const router = express.Router();
const canEdit = requireRole(...ADMIN_ROLES, 'teacher');
router.use(verifyUser);

router.get('/', getCourses);
router.post('/add', canEdit, validate(schemas.course), addCourse);
router.get('/:id', getCourse);
router.put('/:id', canEdit, validate(schemas.course.partial()), updateCourse);
router.delete('/:id', canEdit, deleteCourse);

export default router;
