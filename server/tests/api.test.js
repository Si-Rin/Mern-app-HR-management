import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import createApp from '../app.js';
import User from '../models/User.js';
import Employee from '../models/Employee.js';
import Department from '../models/Department.js';
import Leave from '../models/Leave.js';
import Teacher from '../models/Teacher.js';

process.env.JWT_KEY = 'test-only-key-that-is-at-least-32-characters';

let mongo, app, department, alice, bob, leave;
const tokens = {};
const auth = (who) => ({ Authorization: `Bearer ${tokens[who]}` });

async function makeUser(role) {
    const user = await User.create({
        name: role, role,
        email: `${role}-${new mongoose.Types.ObjectId()}@test.local`,
        password: await bcrypt.hash('correct-password', 4),
    });
    return { user, token: jwt.sign({ _id: user._id }, process.env.JWT_KEY) };
}

async function makeEmployee(employeeId) {
    const { user, token } = await makeUser('employee');
    const record = await Employee.create({
        userId: user._id, employeeId, dob: '1990-01-01', gender: 'female', maritalStatus: 'single',
        handicapStatus: 'none', designation: 'Clerk', department: department._id, salary: 1000,
    });
    return { user, token, record };
}

before(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    app = createApp();
    department = await Department.create({ dep_name: 'IT' });
    alice = await makeEmployee('E1');
    bob = await makeEmployee('E2');
    tokens.alice = alice.token;
    tokens.bob = bob.token;
    tokens.admin = (await makeUser('admin')).token;
    tokens.teacher = (await makeUser('teacher')).token;
    leave = await Leave.create({
        employeeId: bob.record._id, leaveType: 'Sick Leave',
        startDate: '2026-01-05', endDate: '2026-01-06', reason: 'flu',
    });
});

after(async () => {
    await mongoose.disconnect();
    await mongo.stop();
});

describe('authentication', () => {
    test('rejects a missing or forged token', async () => {
        await request(app).get('/api/employee').expect(401);
        const forged = jwt.sign({ _id: alice.user._id }, 'some-other-key');
        await request(app).get('/api/employee').set({ Authorization: `Bearer ${forged}` }).expect(401);
    });

    test('login gives the same error for unknown email and wrong password', async () => {
        const a = await request(app).post('/api/auth/login').send({ email: alice.user.email, password: 'nope' }).expect(401);
        const b = await request(app).post('/api/auth/login').send({ email: 'x@test.local', password: 'nope' }).expect(401);
        assert.equal(a.body.error, b.body.error);
        await request(app).post('/api/auth/login').send({ email: alice.user.email, password: 'correct-password' }).expect(200);
    });

    test('login rejects query-operator injection', async () => {
        await request(app).post('/api/auth/login').send({ email: { $ne: null }, password: 'x' }).expect(400);
    });
});

describe('role authorization', () => {
    const adminOnly = [
        ['get', '/api/employee'], ['post', '/api/employee/add'], ['get', '/api/teachers'],
        ['post', '/api/teachers/add'], ['post', '/api/department/add'], ['get', '/api/leave'],
        ['get', '/api/attendance'], ['get', '/api/attendance/report'], ['put', '/api/attendance/update/E1'],
    ];
    for (const [method, url] of adminOnly) {
        test(`${method.toUpperCase()} ${url} is admin only`, async () => {
            await request(app)[method](url).set(auth('alice')).expect(403);
            await request(app)[method](url).set(auth('teacher')).expect(403);
        });
    }

    test('admin can list employees without password hashes', async () => {
        const res = await request(app).get('/api/employee').set(auth('admin')).expect(200);
        assert.equal(res.body.employees.length, 2);
        assert.ok(!JSON.stringify(res.body).includes('$2'));
    });

    test('attendance never exposes password hashes', async () => {
        const res = await request(app).get('/api/attendance').set(auth('admin')).expect(200);
        assert.equal(res.body.attendance.length, 2);
        assert.ok(!JSON.stringify(res.body).includes('$2'));
    });

    test('admin can mark attendance', async () => {
        const res = await request(app).put('/api/attendance/update/E1').set(auth('admin'))
            .send({ status: 'present' }).expect(200);
        assert.equal(res.body.attendance.status, 'Present');
        const report = await request(app).get('/api/attendance/report?limit=10').set(auth('admin')).expect(200);
        assert.ok(report.body.report.some((r) => r.employeeId === 'E1' && r.dep_name === 'IT'));
    });

    test('teachers can manage courses, employees cannot', async () => {
        const course = { name: 'JS', code: 'JS1', department: String(department._id), description: 'd', duration: '4w' };
        await request(app).post('/api/courses/add').set(auth('alice')).send(course).expect(403);
        await request(app).post('/api/courses/add').set(auth('teacher')).send(course).expect(201);
    });
});

describe('ownership', () => {
    test('an employee can read their own records but not a colleague’s', async () => {
        await request(app).get(`/api/employee/${alice.user._id}`).set(auth('alice')).expect(200);
        await request(app).get(`/api/employee/${bob.record._id}`).set(auth('alice')).expect(403);
        await request(app).get(`/api/leave/${bob.user._id}`).set(auth('alice')).expect(403);
        await request(app).get(`/api/leave/detail/${leave._id}`).set(auth('alice')).expect(403);
        await request(app).get(`/api/leave/detail/${leave._id}`).set(auth('bob')).expect(200);
    });

    test('a leave is always filed for the logged-in user', async () => {
        await request(app).post('/api/leave/add').set(auth('alice')).send({
            userId: String(bob.user._id), leaveType: 'Annual Leave',
            startDate: '2026-02-01', endDate: '2026-02-02', reason: 'trip',
        }).expect(201);
        assert.equal(await Leave.countDocuments({ employeeId: alice.record._id }), 1);
    });

    test('changing a password only affects the caller', async () => {
        const before = (await User.findById(bob.user._id)).password;
        await request(app).put('/api/setting/change-password').set(auth('alice')).send({
            userId: String(bob.user._id), oldPassword: 'correct-password', newPassword: 'a-new-password',
        }).expect(200);
        assert.equal((await User.findById(bob.user._id)).password, before);
    });

    test('only an admin can approve a leave', async () => {
        await request(app).put(`/api/leave/${leave._id}`).set(auth('bob')).send({ status: 'Approved' }).expect(403);
        await request(app).put(`/api/leave/${leave._id}`).set(auth('admin')).send({ status: 'Approved' }).expect(200);
    });
});

describe('salary', () => {
    const pay = () => ({
        employeeId: String(alice.record._id), basicSalary: 1000, allowances: 200,
        deductions: 50, payDate: '2026-12-01', netSalary: 999999,
    });

    test('only an admin can add, and the server computes the net', async () => {
        await request(app).post('/api/salary/add').set(auth('alice')).send(pay()).expect(403);
        const res = await request(app).post('/api/salary/add').set(auth('admin')).send(pay()).expect(201);
        assert.equal(res.body.salary.netSalary, 1150);
        await request(app).post('/api/salary/add').set(auth('admin')).send(pay()).expect(409);
    });

    test('employees see only their own salary', async () => {
        const res = await request(app).get(`/api/salary/${alice.user._id}`).set(auth('alice')).expect(200);
        assert.equal(res.body.salaries.length, 1);
        await request(app).get(`/api/salary/${alice.user._id}`).set(auth('bob')).expect(403);
    });
});

describe('teacher leave', () => {
    test('a teacher can request leave and an admin can see and approve it', async () => {
        const { user, token } = await makeUser('teacher');
        await Teacher.create({
            userId: user._id, teacherId: 'T9', grade: 'Professor', specialite: 'DB', department: department._id,
        });
        const mine = { Authorization: `Bearer ${token}` };
        await request(app).post('/api/leave/add').set(mine).send({
            leaveType: 'Annual Leave', startDate: '2026-03-01', endDate: '2026-03-02', reason: 'conference',
        }).expect(201);
        const own = await request(app).get(`/api/leave/${user._id}`).set(mine).expect(200);
        const id = own.body.leaves[0]._id;
        const all = await request(app).get('/api/leave').set(auth('admin')).expect(200);
        assert.equal(all.body.leaves.find((l) => l._id === id).employeeId.employeeId, 'T9');
        await request(app).get(`/api/leave/detail/${id}`).set(auth('alice')).expect(403);
        await request(app).put(`/api/leave/${id}`).set(auth('admin')).send({ status: 'Approved' }).expect(200);
    });
});

describe('dashboard', () => {
    test('returns institute totals to admins and only personal figures to others', async () => {
        const admin = await request(app).get('/api/dashboard').set(auth('admin')).expect(200);
        assert.equal(admin.body.stats.employees, 2);
        const mine = await request(app).get('/api/dashboard').set(auth('alice')).expect(200);
        assert.equal(mine.body.stats.employees, undefined);
        assert.equal(mine.body.stats.lastNetSalary, 1150);
    });
});

describe('timetable', () => {
    test('admins edit it, and only the owner or an admin can read it', async () => {
        const { user, token } = await makeUser('teacher');
        const teacher = await Teacher.create({
            userId: user._id, teacherId: 'T10', grade: 'Professor', specialite: 'AI', department: department._id,
        });
        const mine = { Authorization: `Bearer ${token}` };
        const slot = { teacherId: String(teacher._id), day: 'Lundi', time: '8:00-10:00', subject: 'Python', room: 'A1', group: 'G1' };
        await request(app).post('/api/timetable/add').set(mine).send(slot).expect(403);
        const added = await request(app).post('/api/timetable/add').set(auth('admin')).send(slot).expect(201);
        await request(app).post('/api/timetable/add').set(auth('admin')).send(slot).expect(409);
        const read = await request(app).get(`/api/timetable/${user._id}`).set(mine).expect(200);
        assert.equal(read.body.slots.length, 1);
        await request(app).get(`/api/timetable/${user._id}`).set(auth('teacher')).expect(403);
        await request(app).delete(`/api/timetable/${added.body.slot._id}`).set(auth('admin')).expect(200);
    });
});

describe('validation, uploads and CORS', () => {
    const newEmployee = () => ({
        name: 'New', email: 'new@test.local', password: 'long-password', role: 'employee', employeeId: 'E3',
        dob: '1995-05-05', gender: 'male', maritalStatus: 'single', designation: 'Dev',
        department: String(department._id), salary: '2000',
    });

    test('bad input returns 400', async () => {
        await request(app).post('/api/department/add').set(auth('admin')).send({}).expect(400);
        await request(app).get('/api/department/not-an-id').set(auth('admin')).expect(400);
    });

    test('rejects a non-image disguised as an image, creating nothing', async () => {
        await request(app).post('/api/employee/add').set(auth('admin')).field(newEmployee())
            .attach('image', Buffer.from('<script>alert(1)</script>'), { filename: 'x.png', contentType: 'image/png' })
            .expect(400);
        assert.equal(await User.countDocuments({ email: 'new@test.local' }), 0);
    });

    test('accepts a valid multipart employee', async () => {
        await request(app).post('/api/employee/add').set(auth('admin')).field(newEmployee()).expect(201);
    });

    test('CORS allows only the configured origin', async () => {
        const ok = await request(app).get('/api/health').set('Origin', 'http://localhost:5173');
        const bad = await request(app).get('/api/health').set('Origin', 'http://evil.example');
        assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
        assert.notEqual(bad.headers['access-control-allow-origin'], 'http://evil.example');
    });
});
