import { z } from 'zod';

const text = z.string().trim().min(1).max(200);
const longText = z.string().trim().max(2000);
const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const date = z.string().refine((v) => !Number.isNaN(Date.parse(v)), 'Invalid date');
const email = z.string().trim().email().max(200);
const password = z.string().min(8, 'Password must be at least 8 characters').max(72);

export const login = z.object({ email, password: z.string().min(1).max(72) });
export const changePassword = z.object({ oldPassword: z.string().min(1).max(72), newPassword: password });

export const department = z.object({ dep_name: text, description: longText.optional() });

export const course = z.object({
    name: text, code: text, department: objectId, description: longText.min(1), duration: text,
});

const handicap = z.string().trim().toLowerCase()
    .pipe(z.enum(['none', 'physical', 'visual', 'hearing', 'mental', 'other']));

export const addEmployee = z.object({
    name: text, email, password,
    role: z.enum(['admin', 'employee']),
    employeeId: text,
    dob: date,
    gender: z.enum(['male', 'female']),
    maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']),
    handicapStatus: handicap.default('none'),
    designation: text,
    department: objectId,
    salary: z.coerce.number().nonnegative(),
});

export const updateEmployee = addEmployee
    .pick({ name: true, maritalStatus: true, designation: true, department: true, salary: true })
    .extend({ handicapStatus: handicap })
    .partial();

const teacherFields = {
    name: text, email,
    teacherId: text,
    grade: z.enum(['Assistant', 'Senior Assistant', 'Associate Professor', 'Professor', 'Emeritus Professor']),
    anciennete: z.coerce.number().int().min(0).max(70),
    specialite: text,
    department: objectId,
    dob: date,
    gender: z.enum(['male', 'female']),
    taughtCourses: z.array(objectId),
};

export const addTeacher = z.object({
    ...teacherFields,
    password,
    anciennete: z.coerce.number().int().min(0).max(70).default(0),
    dob: date.optional(),
    gender: teacherFields.gender.optional(),
    taughtCourses: teacherFields.taughtCourses.default([]),
});

export const updateTeacher = z.object(teacherFields).partial();

export const addLeave = z.object({
    leaveType: z.enum(['Sick Leave', 'Casual Leave', 'Annual Leave', 'Maternity Leave', 'Paternity Leave', 'Unpaid Leave']),
    startDate: date,
    endDate: date,
    reason: longText.min(1),
}).refine((v) => Date.parse(v.startDate) <= Date.parse(v.endDate), {
    message: 'End date must be on or after start date', path: ['endDate'],
});

export const updateLeave = z.object({ status: z.enum(['Approved', 'Rejected']) });

export const updateAttendance = z.object({
    status: z.string()
        .transform((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())
        .pipe(z.enum(['Present', 'Absent', 'Sick', 'Leave'])),
});

const amount = z.coerce.number().min(0).max(1e9);
export const salary = z.object({
    employeeId: objectId,
    basicSalary: amount,
    allowances: amount.default(0),
    deductions: amount.default(0),
    payDate: date,
});
