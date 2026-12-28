import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';

export const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    // Same answer for unknown email and wrong password, so accounts can't be discovered.
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new HttpError(401, 'Invalid email or password');
    }
    const token = jwt.sign({ _id: user._id }, process.env.JWT_KEY, { expiresIn: '1d' });
    res.json({ success: true, token, user: { _id: user._id, name: user.name, role: user.role } });
};

export const verify = (req, res) => res.json({ success: true, user: req.user });
