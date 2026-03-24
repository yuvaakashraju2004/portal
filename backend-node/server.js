const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { spawn } = require('child_process');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Models
const OfficerSchema = new mongoose.Schema({
    id: { type: String, required: true },
    name: { type: String, required: true },
    rank: { type: String, required: true },
    availability: { type: Boolean, default: true }
});
const Officer = mongoose.model('Officer', OfficerSchema);

// Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/police_roster', {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('✅ Connected to MongoDB')).catch(err => console.error(err));

// API: Generate Roster
app.post('/api/generate-roster', async (req, res) => {
    try {
        const { days, shift_types } = req.body;
        const officers = await Officer.find({ availability: true });

        if (officers.length === 0) {
            return res.status(400).json({ status: 'error', message: 'No available officers found' });
        }

        const inputData = {
            officers: officers.map(o => ({ id: o.id, name: o.name })),
            days: days || 7,
            shift_types: shift_types || [
                { id: 'day', name: 'Day Shift', count_required: 2 },
                { id: 'night', name: 'Night Shift', count_required: 1 }
            ]
        };

        const pythonProcess = spawn('python', [path.join(__dirname, '..', 'backend-python', 'generator.py')]);
        
        let resultData = '';
        pythonProcess.stdin.write(JSON.stringify(inputData));
        pythonProcess.stdin.end();

        pythonProcess.stdout.on('data', (data) => {
            resultData += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                return res.status(500).json({ status: 'error', message: 'Python process failed' });
            }
            try {
                const result = JSON.parse(resultData);
                res.json(result);
            } catch (err) {
                res.status(500).json({ status: 'error', message: 'Failed to parse roster result' });
            }
        });

    } catch (err) {
        res.status(500).json({ status: 'error', message: err.message });
    }
});

// API: Officers
app.get('/api/officers', async (req, res) => {
    const officers = await Officer.find();
    res.json(officers);
});

app.post('/api/officers', async (req, res) => {
    const officer = new Officer(req.body);
    await officer.save();
    res.json(officer);
});

// API: Gemini AI assistant Chat
app.post('/api/chat', async (req, res) => {
    const { question } = req.body;
    // Simple mock logic for AI chat (in a real app, call Gemini API here)
    let answer = "I'm your intelligent Police Roster Assistant. How can I help you today?";
    if (question.toLowerCase().includes('roster')) answer = "I can generate the most optimized and fair roster for your team using our AI algorithms.";
    else if (question.toLowerCase().includes('shift')) answer = "Shift balance is priority #1. I'll make sure no one is overworked!";
    
    res.json({ answer });
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
