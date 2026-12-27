const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, 'Doctor full name is required'],
            trim: true,
        },
        specialty: {
            type: String,
            required: [true, 'Specialty is required'],
            trim: true,
        },
        yearsOfExperience: {
            type: Number,
            required: [true, 'Years of experience is required'],
            min: [0, 'Years of experience cannot be negative'],
        },
        photo: {
            type: String,
            required: [true, 'Doctor photo is required'],
        },
        bio: {
            type: String,
            default: '',
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        displayOrder: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

doctorSchema.index({ isActive: 1, displayOrder: 1, createdAt: -1 });

module.exports = mongoose.model('Doctor', doctorSchema);
