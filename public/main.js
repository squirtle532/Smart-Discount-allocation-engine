document.addEventListener('DOMContentLoaded', () => {
    // Select all necessary elements from the DOM once the page is loaded
    const allocationForm = document.getElementById('allocation-form');
    const agentsContainer = document.getElementById('agents-container');
    const addAgentBtn = document.getElementById('add-agent-btn');
    const resultsContainer = document.getElementById('results-container');
    
    let agentCount = 0;

    // --- LOCAL STORAGE FUNCTIONS ---
    const saveDataToLocalStorage = () => {
        const siteKitty = document.getElementById('site-kitty').value;
        const salesAgents = [];
        const agentFieldsets = document.querySelectorAll('.agent-fieldset');
        agentFieldsets.forEach(fieldset => {
            const agent = {
                id: fieldset.querySelector('.agent-id').value,
                performanceScore: fieldset.querySelector('.agent-performance').value,
                seniorityMonths: fieldset.querySelector('.agent-seniority').value,
                targetAchievedPercent: fieldset.querySelector('.agent-target').value,
                activeClients: fieldset.querySelector('.agent-clients').value,
            };
            salesAgents.push(agent);
        });
        const formData = { siteKitty, salesAgents };
        localStorage.setItem('formData', JSON.stringify(formData));
    };

    const loadDataFromLocalStorage = () => {
        const savedData = localStorage.getItem('formData');
        if (savedData) {
            const formData = JSON.parse(savedData);
            document.getElementById('site-kitty').value = formData.siteKitty;
            agentsContainer.innerHTML = '';
            agentCount = 0;
            if (formData.salesAgents && formData.salesAgents.length > 0) {
                formData.salesAgents.forEach(agentData => {
                    addAgentFields();
                    const newFieldset = document.getElementById(`agent-${agentCount}`);
                    newFieldset.querySelector('.agent-id').value = agentData.id;
                    newFieldset.querySelector('.agent-performance').value = agentData.performanceScore;
                    newFieldset.querySelector('.agent-seniority').value = agentData.seniorityMonths;
                    newFieldset.querySelector('.agent-target').value = agentData.targetAchievedPercent;
                    newFieldset.querySelector('.agent-clients').value = agentData.activeClients;
                });
            } else {
                 addAgentFields();
            }
        } else {
            addAgentFields();
        }
    };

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
        agentsContainer.insertAdjacentHTML('beforeend', newAgentHTML);
    };

    // Event listener for the "Add Agent" button
    addAgentBtn.addEventListener('click', addAgentFields);

    // Event listener for the main form submission
    allocationForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        
        resultsContainer.innerHTML = `<p>Calculating...</p>`;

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

        try {
            const response = await fetch('/api/allocate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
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
        
        resultsContainer.innerHTML = tableHTML;
    };
    
    // Listen for any input on the form to trigger a save
    allocationForm.addEventListener('input', saveDataToLocalStorage);

    // Load any saved data when the page first loads
    loadDataFromLocalStorage();
});