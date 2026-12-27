const express = require('express');
const { getPublicDoctorsController } = require('../controllers/doctorProfileController');

const router = express.Router();

// Public: GET /api/doctors & /api/v1/doctors
router.get('/', getPublicDoctorsController);

module.exports = router;
