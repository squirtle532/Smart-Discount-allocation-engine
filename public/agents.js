document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const addAgentForm = document.getElementById('add-agent-form');
    const agentTableBody = document.getElementById('agent-table-body');

    // --- READ ---
    // Function to fetch all agents from the server and render them
    const fetchAndRenderAgents = async () => {
        try {
            const response = await fetch('/api/agents');
            if (!response.ok) throw new Error('Failed to fetch agents.');
            
            const agents = await response.json();
            
            // Clear the current table body
            agentTableBody.innerHTML = '';

            // If no agents, show a message
            if (agents.length === 0) {
                agentTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No agents found. Add one above!</td></tr>';
                return;
            }

            // Create and append a table row for each agent
            agents.forEach(agent => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${agent.id}</td>
                    <td>${agent.performanceScore}</td>
                    <td>${agent.seniorityMonths}</td>
                    <td>${agent.targetAchievedPercent}</td>
                    <td>${agent.activeClients}</td>
                    <td>
                        <button class="delete-btn" data-id="${agent.id}">Delete</button>
                    </td>
                `;
                agentTableBody.appendChild(row);
            });

        } catch (error) {
            console.error('Error fetching agents:', error);
            agentTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:red;">Could not load agents.</td></tr>';
        }
    };

    // --- CREATE ---
    // Event listener for the "Add Agent" form submission
    addAgentForm.addEventListener('submit', async (event) => {
        event.preventDefault(); //

        const newAgent = {
            id: document.getElementById('id').value,
            performanceScore: document.getElementById('performanceScore').value,
            seniorityMonths: document.getElementById('seniorityMonths').value,
            targetAchievedPercent: document.getElementById('targetAchievedPercent').value,
            activeClients: document.getElementById('activeClients').value,
        };

        try {
            const response = await fetch('/api/agents', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAgent),
            });
            if (!response.ok) throw new Error('Failed to add agent.');
            
            addAgentForm.reset(); // Clear the form
            fetchAndRenderAgents(); // Refresh the table
        } catch (error) {
            console.error('Error adding agent:', error);
            alert('Could not add agent. Check the console for details.');
        }
    });

    // --- DELETE ---
    // Using event delegation to handle clicks on delete buttons
    agentTableBody.addEventListener('click', async (event) => {
        if (event.target.classList.contains('delete-btn')) {
            const agentId = event.target.dataset.id;
            
            // Confirm before deleting
            if (!confirm(`Are you sure you want to delete agent ${agentId}?`)) {
                return;
            }

            try {
                const response = await fetch(`/api/agents/${agentId}`, {
                    method: 'DELETE',
                });
                if (!response.ok) throw new Error('Failed to delete agent.');
                
                fetchAndRenderAgents(); // Refresh the table
            } catch (error) {
                console.error('Error deleting agent:', error);
                alert('Could not delete agent.');
            }
        }
    });

    // Initial fetch of agents when the page loads
    fetchAndRenderAgents();
});