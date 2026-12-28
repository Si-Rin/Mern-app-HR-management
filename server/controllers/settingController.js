import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';

export const changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id); // never trust a userId from the client
    if (!(await bcrypt.compare(oldPassword, user.password))) {
        throw new HttpError(400, 'Invalid old password');
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ success: true, message: 'Password changed successfully' });
};
