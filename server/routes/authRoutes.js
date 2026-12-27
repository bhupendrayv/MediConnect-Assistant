const express = require('express');
const { loginController, registerController, doctorForgotPasswordController, adminForgotPasswordController } = require('../controllers/authController');

const router = express.Router();

// REGISTER || POST
router.post('/register', registerController);

// LOGIN || POST
router.post('/login', loginController);

// DOCTOR FORGOT PASSWORD || POST
router.post('/doctor-forgot-password', doctorForgotPasswordController);

// ADMIN FORGOT PASSWORD || POST
router.post('/admin-forgot-password', adminForgotPasswordController);

module.exports = router;
