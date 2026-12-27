const Doctor = require('../models/Doctor');
const User = require('../models/User');

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2MB
const ALLOWED_MIME_PREFIXES = ['data:image/jpeg;base64,', 'data:image/jpg;base64,', 'data:image/png;base64,'];

const ensureAdminUser = async (req, res) => {
    const userId = req.user?.id || req.body.userId;
    if (!userId) {
        res.status(401).send({ success: false, message: 'Unauthorized: Missing user session' });
        return null;
    }
    const user = await User.findById(userId);
    if (!user || (!user.isAdmin && user.role !== 'admin')) {
        res.status(403).send({ success: false, message: 'Forbidden: Administrator access required' });
        return null;
    }
    return user;
};

const validatePhotoInput = (photo) => {
    if (!photo || typeof photo !== 'string' || !photo.trim()) {
        return 'Doctor photo is required';
    }
    if (photo.startsWith('data:')) {
        const lower = photo.toLowerCase();
        const isAllowedType = ALLOWED_MIME_PREFIXES.some((prefix) => lower.startsWith(prefix));
        if (!isAllowedType) {
            return 'Only JPG and PNG images are allowed';
        }
        const base64Part = photo.split(',')[1] || '';
        const approxBytes = Math.ceil((base64Part.length * 3) / 4);
        if (approxBytes > MAX_IMAGE_BYTES) {
            return 'Image size must be 2MB or less';
        }
    }
    return null;
};

// Public: GET /api/doctors (active doctors sorted by displayOrder)
const getPublicDoctorsController = async (req, res) => {
    try {
        const doctors = await Doctor.find({ isActive: true })
            .select('fullName specialty yearsOfExperience photo bio displayOrder')
            .sort({ displayOrder: 1, createdAt: -1 });

        res.status(200).send({
            success: true,
            data: doctors,
        });
    } catch (error) {
        console.error('Error in getPublicDoctorsController:', error);
        res.status(500).send({
            success: false,
            message: 'Error fetching doctor profiles',
            error: error.message,
        });
    }
};

// Admin: GET /api/v1/admin/doctor-profiles
const getAdminDoctorsController = async (req, res) => {
    try {
        const admin = await ensureAdminUser(req, res);
        if (!admin) return;

        const doctors = await Doctor.find({}).sort({ displayOrder: 1, createdAt: -1 });
        res.status(200).send({
            success: true,
            data: doctors,
        });
    } catch (error) {
        console.error('Error in getAdminDoctorsController:', error);
        res.status(500).send({
            success: false,
            message: 'Error fetching doctor profiles',
            error: error.message,
        });
    }
};

// Admin: POST /api/v1/admin/doctor-profiles
const createDoctorProfileController = async (req, res) => {
    try {
        const admin = await ensureAdminUser(req, res);
        if (!admin) return;

        const { fullName, specialty, yearsOfExperience, photo, bio, isActive, displayOrder } = req.body;

        if (!fullName || !fullName.trim()) {
            return res.status(400).send({ success: false, message: 'Full name is required' });
        }
        if (!specialty || !specialty.trim()) {
            return res.status(400).send({ success: false, message: 'Specialty is required' });
        }
        if (yearsOfExperience === undefined || yearsOfExperience === null || Number.isNaN(Number(yearsOfExperience)) || Number(yearsOfExperience) < 0) {
            return res.status(400).send({ success: false, message: 'Valid years of experience is required' });
        }

        const photoError = validatePhotoInput(photo);
        if (photoError) {
            return res.status(400).send({ success: false, message: photoError });
        }

        const doctor = await Doctor.create({
            fullName: fullName.trim(),
            specialty: specialty.trim(),
            yearsOfExperience: Number(yearsOfExperience),
            photo: photo.trim(),
            bio: bio ? bio.trim() : '',
            isActive: isActive !== undefined ? Boolean(isActive) : true,
            displayOrder: displayOrder !== undefined && displayOrder !== '' ? Number(displayOrder) : 0,
        });

        res.status(201).send({
            success: true,
            message: 'Doctor profile created successfully',
            data: doctor,
        });
    } catch (error) {
        console.error('Error in createDoctorProfileController:', error);
        res.status(500).send({
            success: false,
            message: 'Failed to create doctor profile',
            error: error.message,
        });
    }
};

// Admin: PUT /api/v1/admin/doctor-profiles/:id
const updateDoctorProfileController = async (req, res) => {
    try {
        const admin = await ensureAdminUser(req, res);
        if (!admin) return;

        const { id } = req.params;
        const { fullName, specialty, yearsOfExperience, photo, bio, isActive, displayOrder } = req.body;

        const doctor = await Doctor.findById(id);
        if (!doctor) {
            return res.status(404).send({ success: false, message: 'Doctor profile not found' });
        }

        if (fullName !== undefined) {
            if (!fullName.trim()) {
                return res.status(400).send({ success: false, message: 'Full name cannot be empty' });
            }
            doctor.fullName = fullName.trim();
        }
        if (specialty !== undefined) {
            if (!specialty.trim()) {
                return res.status(400).send({ success: false, message: 'Specialty cannot be empty' });
            }
            doctor.specialty = specialty.trim();
        }
        if (yearsOfExperience !== undefined) {
            if (Number.isNaN(Number(yearsOfExperience)) || Number(yearsOfExperience) < 0) {
                return res.status(400).send({ success: false, message: 'Valid years of experience is required' });
            }
            doctor.yearsOfExperience = Number(yearsOfExperience);
        }
        if (photo !== undefined) {
            const photoError = validatePhotoInput(photo);
            if (photoError) {
                return res.status(400).send({ success: false, message: photoError });
            }
            doctor.photo = photo.trim();
        }
        if (bio !== undefined) {
            doctor.bio = bio ? bio.trim() : '';
        }
        if (isActive !== undefined) {
            doctor.isActive = Boolean(isActive);
        }
        if (displayOrder !== undefined && displayOrder !== '') {
            doctor.displayOrder = Number(displayOrder);
        }

        await doctor.save();

        res.status(200).send({
            success: true,
            message: 'Doctor profile updated successfully',
            data: doctor,
        });
    } catch (error) {
        console.error('Error in updateDoctorProfileController:', error);
        res.status(500).send({
            success: false,
            message: 'Failed to update doctor profile',
            error: error.message,
        });
    }
};

// Admin: PATCH /api/v1/admin/doctor-profiles/:id/toggle
const toggleDoctorProfileStatusController = async (req, res) => {
    try {
        const admin = await ensureAdminUser(req, res);
        if (!admin) return;

        const doctor = await Doctor.findById(req.params.id);
        if (!doctor) {
            return res.status(404).send({ success: false, message: 'Doctor profile not found' });
        }

        doctor.isActive = !doctor.isActive;
        await doctor.save();

        res.status(200).send({
            success: true,
            message: `Doctor ${doctor.isActive ? 'activated' : 'deactivated'} successfully`,
            data: doctor,
        });
    } catch (error) {
        console.error('Error in toggleDoctorProfileStatusController:', error);
        res.status(500).send({
            success: false,
            message: 'Failed to toggle doctor status',
            error: error.message,
        });
    }
};

// Admin: DELETE /api/v1/admin/doctor-profiles/:id
const deleteDoctorProfileController = async (req, res) => {
    try {
        const admin = await ensureAdminUser(req, res);
        if (!admin) return;

        const doctor = await Doctor.findByIdAndDelete(req.params.id);
        if (!doctor) {
            return res.status(404).send({ success: false, message: 'Doctor profile not found' });
        }

        res.status(200).send({
            success: true,
            message: 'Doctor profile deleted successfully',
        });
    } catch (error) {
        console.error('Error in deleteDoctorProfileController:', error);
        res.status(500).send({
            success: false,
            message: 'Failed to delete doctor profile',
            error: error.message,
        });
    }
};

module.exports = {
    getPublicDoctorsController,
    getAdminDoctorsController,
    createDoctorProfileController,
    updateDoctorProfileController,
    toggleDoctorProfileStatusController,
    deleteDoctorProfileController,
};
