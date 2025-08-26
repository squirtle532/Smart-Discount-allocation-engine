// 1. Require necessary modules
const express = require('express');
const { allocate_discounts } = require('./allocator_engine.js');

// 2. Setup the Express app
const app = express();
const port = 3000;

// 3. Middleware
// This tells Express to automatically parse incoming JSON data
app.use(express.json()); 
// This tells Express to serve the static files (HTML, CSS, JS) from the 'public' directory
app.use(express.static('public'));

// 4. API Routes
app.post('/api/allocate', (req, res) => {
  // Get the data from the request body sent by the frontend
  const { siteKitty, salesAgents } = req.body;

  // Basic validation to ensure we have the data we need
  if (siteKitty === undefined || !salesAgents) {
    return res.status(400).json({ error: 'Missing siteKitty or salesAgents in request body' });
  }

  // Use the imported function from our engine to perform the calculation
  const result = allocate_discounts(siteKitty, salesAgents);

  // Send the result back to the frontend as a JSON response
  res.json(result);
});

// 5. Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});