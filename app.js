// 1. Require necessary modules
const express = require('express');
const mongoose = require('mongoose');
const { allocate_discounts } = require('./allocator_engine.js');

// 2. Setup the Express app
const app = express();
const port = 3000;

// 3. Middleware
app.use(express.json());
app.use(express.static('public'));

// 4. Connect to MongoDB
const dbURI = 'mongodb://localhost:27017/discountDB';
mongoose.connect(dbURI)
    .then((result) => console.log('Connected to MongoDB'))
    .catch((err) => console.log(err));

// 5. Define Agent Schema & Model
const agentSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    performanceScore: { type: Number, required: true },
    seniorityMonths: { type: Number, required: true },
    targetAchievedPercent: { type: Number, required: true },
    activeClients: { type: Number, required: true }
});

const Agent = mongoose.model('Agent', agentSchema);


// 6. API Routes
// --- Allocation Engine Route ---
app.post('/api/allocate', (req, res) => {
    const { siteKitty, salesAgents } = req.body;
    if (siteKitty === undefined || !salesAgents) {
        return res.status(400).json({ error: 'Missing siteKitty or salesAgents in request body' });
    }
    const result = allocate_discounts(siteKitty, salesAgents);
    res.json(result);
});

// --- NEW: CRUD API Endpoints for Agents ---

// GET all agents (Read)
app.get('/api/agents', async (req, res) => {
    try {
        const agents = await Agent.find();
        res.json(agents);
    } catch (err) {
        res.status(500).json({ error: 'Server error while fetching agents' });
    }
});

// POST a new agent (Create)
app.post('/api/agents', async (req, res) => {
    try {
        const newAgent = new Agent(req.body);
        const savedAgent = await newAgent.save();
        res.status(201).json(savedAgent);
    } catch (err) {
        res.status(400).json({ error: 'Failed to create agent. Check your data.' });
    }
});

// PUT (Update) an agent by ID
app.put('/api/agents/:agentId', async (req, res) => {
    try {
        const updatedAgent = await Agent.findOneAndUpdate({ id: req.params.agentId }, req.body, { new: true });
        if (!updatedAgent) {
            return res.status(404).json({ error: 'Agent not found' });
        }
        res.json(updatedAgent);
    } catch (err) {
        res.status(400).json({ error: 'Failed to update agent.' });
    }
});

// DELETE an agent by ID
app.delete('/api/agents/:agentId', async (req, res) => {
    try {
        const deletedAgent = await Agent.findOneAndDelete({ id: req.params.agentId });
        if (!deletedAgent) {
            return res.status(404).json({ error: 'Agent not found' }); // Corrected line
        }
        res.json({ message: 'Agent deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Server error while deleting agent.' });
    }
});


// 7. Start the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});