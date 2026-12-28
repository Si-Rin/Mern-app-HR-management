import Course from '../models/Course.js';
import Department from '../models/Department.js';
import HttpError from '../utils/httpError.js';

const findCourse = async (id) => {
    const course = await Course.findById(id);
    if (!course) throw new HttpError(404, 'Course not found');
    return course;
};

const assertDepartment = async (id) => {
    if (id && !(await Department.exists({ _id: id }))) throw new HttpError(400, 'Department not found');
};

export const addCourse = async (req, res) => {
    await assertDepartment(req.body.department);
    if (await Course.exists({ code: req.body.code })) throw new HttpError(409, 'Course code already exists');
    const course = await Course.create(req.body);
    res.status(201).json({ success: true, message: 'Course created successfully', data: { courseId: course._id } });
};

export const getCourses = async (req, res) => {
    // The model field is dep_name (the course table displays it).
    res.json({ success: true, courses: await Course.find().populate('department', 'dep_name') });
};

export const getCourse = async (req, res) => {
    const course = await findCourse(req.params.id);
    await course.populate('department', 'dep_name');
    res.json({ success: true, course });
};

export const updateCourse = async (req, res) => {
    const course = await findCourse(req.params.id);
    await assertDepartment(req.body.department);
    course.set(req.body);
    await course.save();
    res.json({ success: true, message: 'Course updated successfully', course });
};

export const deleteCourse = async (req, res) => {
    const course = await findCourse(req.params.id);
    await course.deleteOne();
    res.json({ success: true, message: 'Course deleted successfully' });
};
