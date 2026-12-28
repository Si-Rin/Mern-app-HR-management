import bcrypt from 'bcryptjs';
import Teacher from '../models/Teacher.js';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Course from '../models/Course.js';
import Leave from '../models/Leave.js';
import Slot from '../models/Slot.js';
import HttpError from '../utils/httpError.js';
import { saveImage } from '../middleware/upload.js';
import { assertSelfOrAdmin } from '../utils/roles.js';

const withDetails = (query) => query
    .populate('userId', { password: 0 })
    .populate('department')
    .populate('taughtCourses');

const findTeacher = async (id) => {
    const teacher = await Teacher.findById(id);
    if (!teacher) throw new HttpError(404, 'Teacher not found');
    return teacher;
};

const assertReferences = async ({ department, taughtCourses }) => {
    if (department && !(await Department.exists({ _id: department }))) {
        throw new HttpError(400, 'Department not found');
    }
    if (taughtCourses?.length
        && (await Course.countDocuments({ _id: { $in: taughtCourses } })) !== taughtCourses.length) {
        throw new HttpError(400, 'Invalid courses');
    }
};

export const addTeacher = async (req, res) => {
    const { name, email, password, ...details } = req.body;
    await assertReferences(details);
    if (await User.exists({ email })) throw new HttpError(409, 'Email already exists');
    if (await Teacher.exists({ teacherId: details.teacherId })) {
        throw new HttpError(409, 'Teacher ID already exists');
    }

    const user = await User.create({
        name, email,
        role: 'teacher',
        password: await bcrypt.hash(password, 10),
        profileImage: await saveImage(req.file),
    });
    try {
        await Teacher.create({ ...details, userId: user._id });
    } catch (error) {
        await user.deleteOne();
        throw error;
    }
    res.status(201).json({
        success: true,
        message: 'Teacher created successfully',
        data: { userId: user._id, teacherId: details.teacherId },
    });
};

export const getTeachers = async (req, res) => {
    res.json({ success: true, teachers: await withDetails(Teacher.find()) });
};

// :id can be a teacher id or a user id
export const getTeacher = async (req, res) => {
    const { id } = req.params;
    const teacher = (await withDetails(Teacher.findById(id)))
        ?? (await withDetails(Teacher.findOne({ userId: id })));
    if (!teacher) throw new HttpError(404, 'Teacher not found');
    assertSelfOrAdmin(req.user, teacher.userId?._id);
    res.json({ success: true, teacher });
};

export const updateTeacher = async (req, res) => {
    const teacher = await findTeacher(req.params.id);
    const user = await User.findById(teacher.userId);
    if (!user) throw new HttpError(404, 'User not found');

    const { name, email, ...details } = req.body;
    await assertReferences(details);
    if (email && (await User.exists({ email, _id: { $ne: user._id } }))) {
        throw new HttpError(409, 'Email already exists');
    }

    teacher.set({ ...details, updatedAt: Date.now() });
    await teacher.validate();

    if (name) user.name = name;
    if (email) user.email = email;
    if (req.file) user.profileImage = await saveImage(req.file);
    await user.save();
    await teacher.save();
    res.json({ success: true, message: 'Teacher updated' });
};

export const deleteTeacher = async (req, res) => {
    const teacher = await findTeacher(req.params.id);
    await User.findByIdAndDelete(teacher.userId);
    await Leave.deleteMany({ teacherId: teacher._id });
    await Slot.deleteMany({ teacherId: teacher._id });
    await teacher.deleteOne();
    res.json({ success: true, message: 'Teacher deleted' });
};
