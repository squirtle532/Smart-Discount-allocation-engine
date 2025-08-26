document.addEventListener('DOMContentLoaded', () => {
    // Select all necessary elements from the DOM once the page is loaded
    const allocationForm = document.getElementById('allocation-form');
    const agentsContainer = document.getElementById('agents-container');
    const addAgentBtn = document.getElementById('add-agent-btn');
    const resultsContainer = document.getElementById('results-container');
    
    let agentCount = 0;

    // Function to add a new set of agent input fields
    const addAgentFields = () => {
        agentCount++;
        const agentId = `agent-${agentCount}`;
        
        const newAgentHTML = `
            <fieldset class="agent-fieldset" id="${agentId}">
                <div class="form-group">
                    <label for="id-${agentId}">Agent ID</label>
                    <input type="text" id="id-${agentId}" class="agent-id" placeholder="e.g., A1" required>
                </div>
                <div class="form-group">
                    <label for="perf-${agentId}">Performance Score</label>
                    <input type="number" id="perf-${agentId}" class="agent-performance" placeholder="0-100" required>
                </div>
                <div class="form-group">
                    <label for="seniority-${agentId}">Seniority (Months)</label>
                    <input type="number" id="seniority-${agentId}" class="agent-seniority" placeholder="e.g., 18" required>
                </div>
                <div class="form-group">
                    <label for="target-${agentId}">Target Achieved (%)</label>
                    <input type="number" id="target-${agentId}" class="agent-target" placeholder="e.g., 85" required>
                </div>
                <div class="form-group">
                    <label for="clients-${agentId}">Active Clients</label>
                    <input type="number" id="clients-${agentId}" class="agent-clients" placeholder="e.g., 12" required>
                </div>
            </fieldset>
        `;
        // Insert the new HTML into the container
        agentsContainer.insertAdjacentHTML('beforeend', newAgentHTML);
    };

    // Add one set of agent fields when the page loads
    addAgentFields();

    // Event listener for the "Add Agent" button
    addAgentBtn.addEventListener('click', addAgentFields);

    // Event listener for the main form submission
    allocationForm.addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevents the default form submission (page reload) [cite: 2160]
        
        // 1. Collect data from the form
        const siteKitty = parseFloat(document.getElementById('site-kitty').value);
        const salesAgents = [];
        const agentFieldsets = document.querySelectorAll('.agent-fieldset');

        agentFieldsets.forEach(fieldset => {
            const agent = {
                id: fieldset.querySelector('.agent-id').value,
                performanceScore: parseFloat(fieldset.querySelector('.agent-performance').value),
                seniorityMonths: parseFloat(fieldset.querySelector('.agent-seniority').value),
                targetAchievedPercent: parseFloat(fieldset.querySelector('.agent-target').value),
                activeClients: parseFloat(fieldset.querySelector('.agent-clients').value),
            };
            salesAgents.push(agent);
        });

        const requestBody = { siteKitty, salesAgents };

        // 2. Send data to the backend API using fetch
        try {
            const response = await fetch('/api/allocate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody), // Convert JS object to a JSON string [cite: 2263]
            });

            if (!response.ok) {
                throw new Error('Network response was not ok.');
            }

            const data = await response.json();
            displayResults(data.allocations);
        } catch (error) {
            resultsContainer.innerHTML = `<p style="color: red;">Error: Could not fetch allocation results. Please try again.</p>`;
            console.error('There was a problem with the fetch operation:', error);
        }
    });

    // Function to display the results in a table
    const displayResults = (allocations) => {
        if (!allocations || allocations.length === 0) {
            resultsContainer.innerHTML = `<p>No allocations to display.</p>`;
            return;
        }

        // Create table headers
        let tableHTML = `
            <table>
                <thead>
                    <tr>
                        <th>Agent ID</th>
                        <th>Assigned Discount ($)</th>
                        <th>Justification</th>
                    </tr>
                </thead>
                <tbody>
        `;

        // Create a table row for each allocation
        allocations.forEach(agent => {
            tableHTML += `
                <tr>
                    <td>${agent.id}</td>
                    <td>${agent.assignedDiscount.toLocaleString()}</td>
                    <td>${agent.justification}</td>
                </tr>
            `;
        });

        tableHTML += `</tbody></table>`;
        
        // Set the innerHTML of the results container to the new table [cite: 1912]
        resultsContainer.innerHTML = tableHTML;
    };
});