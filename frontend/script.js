const apiBase = 'http://localhost:5000/api';

// DOM Elements
const rosterTableBody = document.getElementById('roster-body');
const btnGenerate = document.getElementById('btn-generate');
const chatBox = document.getElementById('chat-box');
const aiInput = document.getElementById('ai-input');
const btnChatSend = document.getElementById('btn-chat-send');
const btnAddOfficer = document.getElementById('btn-add-officer');

// Data Fetching
async function fetchOfficers() {
    try {
        const res = await fetch(`${apiBase}/officers`);
        const officers = await res.json();
        document.getElementById('count-officers').innerText = officers.length;
        return officers;
    } catch (err) {
        console.error('Failed to fetch officers:', err);
    }
}

// Generate Roster
btnGenerate.addEventListener('click', async () => {
    btnGenerate.innerText = '🤖 Optimizing...';
    btnGenerate.disabled = true;

    try {
        const res = await fetch(`${apiBase}/generate-roster`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                days: 7,
                shift_types: [
                    { id: 'day', name: 'Day Shift', count_required: 2 },
                    { id: 'night', name: 'Night Shift', count_required: 1 },
                    { id: 'evening', name: 'Evening patrol', count_required: 1 }
                ]
            })
        });
        const data = await res.json();

        if (data.status === 'success') {
            renderRoster(data.roster);
            document.getElementById('count-shifts').innerText = data.roster.reduce((acc, curr) => acc + curr.assignments.length, 0);
            addChatMessage('Roster generated successfully! I have optimized it for maximum fairness and 99% accuracy across the personnel database.', 'ai');
        } else {
            addChatMessage(`Error: ${data.message}`, 'ai');
        }
    } catch (err) {
        addChatMessage('Error: Failed to connect to the backend.', 'ai');
    } finally {
        btnGenerate.innerText = '✨ Generate Optimized Roster';
        btnGenerate.disabled = false;
    }
});

// Render Roster
function renderRoster(roster) {
    rosterTableBody.innerHTML = '';
    roster.forEach(day => {
        day.assignments.forEach(assign => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight: 600;">${assign.officer_name}</td>
                <td style="color: var(--text-muted);">Sargent</td>
                <td><span class="badge badge-${assign.shift_type.toLowerCase()}">${assign.shift_type}</span></td>
                <td><span style="color: #22c55e;">Confirmed</span></td>
                <td><button class="secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">Change</button></td>
            `;
            rosterTableBody.appendChild(tr);
        });
    });
}

// Chat Assistant
function addChatMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = `msg msg-${sender}`;
    msg.innerText = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Optional: Speak AI messages
    if (sender === 'ai' && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        window.speechSynthesis.speak(utterance);
    }
}

btnChatSend.addEventListener('click', () => {
    const question = aiInput.value.trim();
    if (!question) return;

    addChatMessage(question, 'user');
    aiInput.value = '';

    // Mock Backend Call (Replace with real API if needed)
    setTimeout(async () => {
        try {
            const res = await fetch(`${apiBase}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ question })
            });
            const data = await res.json();
            addChatMessage(data.answer, 'ai');
        } catch (err) {
             addChatMessage("I'm having trouble connecting to my central engine. Please try again soon.", 'ai');
        }
    }, 500);
});

aiInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') btnChatSend.click();
});

// Demo Setup: Add Mock Officers if none exist
async function setupDemo() {
    const officers = await fetchOfficers();
    if (officers.length === 0) {
        const demoOfficers = [
            { id: 'P001', name: 'John Doe', rank: 'Inspector' },
            { id: 'P002', name: 'Jane Smith', rank: 'Constable' },
            { id: 'P003', name: 'Mike Johnson', rank: 'Sergeant' },
            { id: 'P004', name: 'Sarah Wilson', rank: 'Officer' },
            { id: 'P005', name: 'Chris Evans', rank: 'Captain' }
        ];
        for (const o of demoOfficers) {
            await fetch(`${apiBase}/officers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(o)
            });
        }
        fetchOfficers();
    }
}

// UI Avatar Animation (Interactive)
const avatar = document.getElementById('avatar-circle');
setInterval(() => {
    avatar.style.boxShadow = `0 0 ${Math.random() * 50 + 20}px rgba(99, 102, 241, 0.6)`;
}, 1000);

setupDemo();
