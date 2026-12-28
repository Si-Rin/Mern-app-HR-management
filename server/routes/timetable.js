import express from 'express';
import { z } from 'zod';
import Slot, { DAYS, TIMES } from '../models/Slot.js';
import Teacher from '../models/Teacher.js';
import verifyUser, { requireRole } from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import HttpError from '../utils/httpError.js';
import { ADMIN_ROLES, assertSelfOrAdmin } from '../utils/roles.js';

const text = z.string().trim().min(1).max(100);
const schema = z.object({
    teacherId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id'),
    day: z.enum(DAYS), time: z.enum(TIMES), subject: text, room: text, group: text,
});

const router = express.Router();
const admin = requireRole(...ADMIN_ROLES);
router.use(verifyUser);

// :id can be a teacher id or a user id
router.get('/:id', async (req, res) => {
    const teacher = await Teacher.findOne({ $or: [{ _id: req.params.id }, { userId: req.params.id }] });
    assertSelfOrAdmin(req.user, teacher?.userId ?? req.params.id);
    if (!teacher) throw new HttpError(404, 'Teacher not found');
    res.json({ success: true, teacherId: teacher._id, slots: await Slot.find({ teacherId: teacher._id }) });
});

router.post('/add', admin, validate(schema), async (req, res) => {
    const { teacherId, day, time } = req.body;
    if (!(await Teacher.exists({ _id: teacherId }))) throw new HttpError(404, 'Teacher not found');
    if (await Slot.exists({ teacherId, day, time })) throw new HttpError(409, 'This time slot is already taken');
    res.status(201).json({ success: true, slot: await Slot.create(req.body) });
});

router.delete('/:id', admin, async (req, res) => {
    if (!(await Slot.findByIdAndDelete(req.params.id))) throw new HttpError(404, 'Slot not found');
    res.json({ success: true });
});

export default router;
