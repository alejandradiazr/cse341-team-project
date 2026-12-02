import bcrypt from 'bcrypt';

import {
    createUser,
    findUserByEmail,
    findUserByUsername
} from '../models/users.js';

import { getRoleByName } from '../models/roles.js';

const PASSWORD_MIN_LENGTH = 8;

export function loginPage(req, res) {
    return res.render('auth/login', {
        title: 'Login',
        error: null,
        registered: req.query.registered === 'true'
    });
}

export function registerPage(req, res) {
    return res.render('auth/register', {
        title: 'Create Account',
        error: null,
        formData: {}
    });
}

export async function registerUser(req, res, next) {
    try {
        const displayName = req.body.displayName?.trim();
        const username = req.body.username?.trim().toLowerCase();
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;
        const confirmPassword = req.body.confirmPassword;

        const formData = { displayName, username, email };

        if (!displayName || !username || !email || !password || !confirmPassword) {
            return res.status(400).render('auth/register', {
                title: 'Create Account',
                error: 'All fields are required.',
                formData
            });
        }

        if (password.length < PASSWORD_MIN_LENGTH) {
            return res.status(400).render('auth/register', {
                title: 'Create Account',
                error: `Password must contain at least ${PASSWORD_MIN_LENGTH} characters.`,
                formData
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('auth/register', {
                title: 'Create Account',
                error: 'Passwords do not match.',
                formData
            });
        }

        const existingUsername = await findUserByUsername(username);

        if (existingUsername) {
            return res.status(409).render('auth/register', {
                title: 'Create Account',
                error: 'That username is already taken.',
                formData
            });
        }

        const existingEmail = await findUserByEmail(email);

        if (existingEmail) {
            return res.status(409).render('auth/register', {
                title: 'Create Account',
                error: 'An account with that email already exists.',
                formData
            });
        }

        const customerRole = await getRoleByName('customer');

        if (!customerRole) {
            return next(new Error('Customer role has not been initialized.'));
        }

        const passwordHash = await bcrypt.hash(password, 12);

        await createUser({
            displayName,
            username,
            email,
            passwordHash,
            role: customerRole._id
        });

        return res.redirect('/login?registered=true');
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).render('auth/register', {
                title: 'Create Account',
                error: 'That username or email is already registered.',
                formData: {
                    displayName: req.body.displayName,
                    username: req.body.username,
                    email: req.body.email
                }
            });
        }

        return next(error);
    }
}

export async function loginUser(req, res, next) {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const password = req.body.password;

        if (!email || !password) {
            return res.status(400).render('auth/login', {
                title: 'Login',
                error: 'Email and password are required.',
                registered: false
            });
        }

        const user = await findUserByEmail(email);

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).render('auth/login', {
                title: 'Login',
                error: 'Invalid email or password.',
                registered: false
            });
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate((error) => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.user = {
            userId: user._id.toString(),
            username: user.username,
            displayName: user.displayName,
            role: user.role.name
        };

        await new Promise((resolve, reject) => {
            req.session.save((error) => {
                if (error) reject(error);
                else resolve();
            });
        });

        if (user.role.name === 'admin') {
            return res.redirect('/admin');
        }

        return res.redirect('/');
    } catch (error) {
        return next(error);
    }
}

export function logoutUser(req, res, next) {
    req.session.destroy((error) => {
        if (error) {
            return next(error);
        }

        res.clearCookie('connect.sid');
        return res.redirect('/');
    });
}