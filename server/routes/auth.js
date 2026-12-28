import express from 'express';
import { login, verify } from '../controllers/authController.js';
import verifyUser from '../middleware/authMiddleware.js';
import validate from '../middleware/validate.js';
import * as schemas from '../validation/schemas.js';

const router = express.Router();

router.post('/login', validate(schemas.login), login);
router.get('/verify', verifyUser, verify);

export default router;
