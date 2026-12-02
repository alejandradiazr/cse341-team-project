import { getUserById } from '../models/users.js';

export function loadSessionUser() {
    return async (req, res, next) => {
        try {
            const userId = req.session?.user?.userId;

            if (!userId) {
                res.locals.currentUser = null;
                return next();
            }

            const user = await getUserById(userId);

            if (!user) {
                delete req.session.user;
                res.locals.currentUser = null;
                return next();
            }

            req.user = {
                userId: user._id.toString(),
                username: user.username,
                displayName: user.displayName,
                role: user.role.name
            };

            res.locals.currentUser = req.user;

            return next();
        } catch (error) {
            return next(error);
        }
    };
}

export function requireApiLogin() {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required.'
            });
        }

        return next();
    };
}

export function requirePageLogin() {
    return (req, res, next) => {
        if (!req.user) {
            return res.redirect('/login');
        }

        return next();
    };
}

export function requireApiRole(role) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                error: 'Authentication required.'
            });
        }

        if (req.user.role !== role) {
            return res.status(403).json({
                error: 'You do not have permission to access this resource.'
            });
        }

        return next();
    };
}

export function requirePageRole(role) {
    return (req, res, next) => {
        if (!req.user) {
            return res.redirect('/login');
        }

        if (req.user.role !== role) {
            return res.status(403).render('errors/403', {
                title: 'Access Denied'
            });
        }

        return next();
    };
}