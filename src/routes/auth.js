import { Router } from 'express';

import {
    loginPage,
    registerPage,
    registerUser,
    loginUser,
    logoutUser
} from '../controllers/auth.js';

const router = Router();

// Registration page and submission.
router.get('/register', registerPage);
router.post('/register', registerUser);

// Login page and submission.
router.get('/login', loginPage);
router.post('/login', loginUser);

// Logout.
router.post('/logout', logoutUser);

export default router;