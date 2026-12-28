import express from 'express';
import { changePassword } from '../controllers/settingController.js';
import verifyUser from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';

const router = express.Router();

router.put('/change-password', verifyUser, validate(schemas.changePassword), changePassword);

export default router;
