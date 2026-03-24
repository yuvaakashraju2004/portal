const mongoose = require('mongoose');

const officerSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    rank: { type: String, required: true },
    specialization: { type: String, default: 'General Duty' },
    availability: { type: Boolean, default: true },
    lastShiftDate: { type: Date, default: null },
    totalHoursThisMonth: { type: Number, default: 0 }
});

const rosterSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    shifts: [{
        officer: { type: mongoose.Schema.Types.ObjectId, ref: 'Officer' },
        startTime: String,
        endTime: String,
        dutyType: String, // e.g., 'Patrolling', 'Station Duty', 'Night Watch'
        location: String
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = {
    Officer: mongoose.model('Officer', officerSchema),
    Roster: mongoose.model('Roster', rosterSchema)
};
