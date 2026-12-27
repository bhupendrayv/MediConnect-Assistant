const express = require('express');
const {
    getAllUsersController,
    getAllDoctorsController,
    addDoctorController,
    changeAccountStatusController,
    getSiteSettingsController,
    updateSiteSettingsController,
    getAdminOverviewStatsController,
    getAllAppointmentsController,
    updateAppointmentStatusByAdminController,
    broadcastNotificationController
} = require('../controllers/adminController');
const {
    getAllBloodRequestsController,
    updateBloodStatusController
} = require('../controllers/bloodBankController');
const {
    confirmCashPaymentController
} = require('../controllers/doctorController');
const {
    getAdminDoctorsController,
    createDoctorProfileController,
    updateDoctorProfileController,
    toggleDoctorProfileStatusController,
    deleteDoctorProfileController
} = require('../controllers/doctorProfileController');

const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

// Overview Stats & Analytics || GET
router.get('/overview-stats', authMiddleware, getAdminOverviewStatsController);

// Get All Users || GET
router.get('/getAllUsers', authMiddleware, getAllUsersController);

// Doctor Management Routes
router.get('/getAllDoctors', authMiddleware, getAllDoctorsController);
router.post('/addDoctor', authMiddleware, addDoctorController);
router.post('/changeAccountStatus', authMiddleware, changeAccountStatusController);

// Appointments Global Ledger & Moderation
router.get('/getAllAppointments', authMiddleware, getAllAppointmentsController);
router.post('/updateAppointmentStatus', authMiddleware, updateAppointmentStatusByAdminController);
router.post('/confirm-cash-payment', authMiddleware, confirmCashPaymentController);

// Notification Broadcast Route
router.post('/broadcast-notification', authMiddleware, broadcastNotificationController);

// Blood Bank Admin Routes
router.get('/getAllBloodRequests', authMiddleware, getAllBloodRequestsController);
router.post('/updateBloodStatus', authMiddleware, updateBloodStatusController);

// Site Settings Routes
router.get('/getSiteSettings', authMiddleware, getSiteSettingsController);
router.post('/updateSiteSettings', authMiddleware, updateSiteSettingsController);

// Doctor Profiles (Public Showcase Management) Routes
router.get('/doctor-profiles', authMiddleware, getAdminDoctorsController);
router.post('/doctor-profiles', authMiddleware, createDoctorProfileController);
router.put('/doctor-profiles/:id', authMiddleware, updateDoctorProfileController);
router.patch('/doctor-profiles/:id/toggle', authMiddleware, toggleDoctorProfileStatusController);
router.delete('/doctor-profiles/:id', authMiddleware, deleteDoctorProfileController);

module.exports = router;

