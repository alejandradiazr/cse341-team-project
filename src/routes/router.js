import { Router } from 'express';

import railTripsRouter from './trips.js';
import authRouter from './auth.js';
import { trainsApi, trainsPage } from './trains.js';
import { homePage, aboutPage, testErrorPage } from './index.js';
import tripsApiRouter from './api-routes.js';
import { bookingsAdminPage } from '../controllers/bookings.js';
import {
    requirePageLogin,
    requirePageRole
} from '../middleware/auth.js';

const router = Router();

// Authentication routes.
router.use('/', authRouter);

// Home page.
router.get('/', homePage);

// About page.
router.get('/about', aboutPage);

// Trains page.
router.get('/trains', trainsPage);

// Bookings administration page.
router.get('/bookings-admin', bookingsAdminPage);

// Admin dashboard (restricted to administrators).
router.get(
    '/admin',
    requirePageLogin(),
    requirePageRole('admin'),
    (req, res) => {
        return res.render('admin/dashboard', {
            title: 'Admin Dashboard'
        });
    }
);

// Trains API.
router.get('/api/trains', trainsApi);

// Trips API.
router.use('/api', tripsApiRouter);

// Rail trips.
router.use('/trips', railTripsRouter);

// Test 500 error page.
router.get('/500', testErrorPage);

export default router;