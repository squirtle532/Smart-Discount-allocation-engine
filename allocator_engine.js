/**
 * Normalizes a value from a given range to a 0-1 scale.
 * @param {number} value The value to normalize.
 * @param {number} min_val The minimum value in the range.
 * @param {number} max_val The maximum value in the range.
 * @returns {number} The normalized value.
 */
function normalize(value, min_val, max_val) {
  if (max_val === min_val) {
    return 0.0;
  }
  return (value - min_val) / (max_val - min_val);
}

/**
 * Creates a human-readable justification based on an agent's score components.
 * @param {Array<Object>} components The components of an agent's score.
 * @returns {string} The justification string.
 */
function generate_justification(components) {
  const parts = [];
  // Define a threshold for what is considered a "significant" contribution
  const threshold = 0.15;

  for (const component of components) {
    const [feature, contribution] = component;
    if (contribution > threshold) {
      switch (feature) {
        case "performanceScore":
          parts.push("high performance");
          break;
        case "seniorityMonths":
          parts.push("long-term contribution");
          break;
        case "targetAchievedPercent":
          parts.push("strong target achievement");
          break;
        case "activeClients":
          parts.push("high client workload");
          break;
      }
    }
  }

  if (parts.length === 0) {
    return "Standard allocation";
  }

  // Capitalize the first letter and join the parts
  const justification = parts.join(" and ");
  return justification.charAt(0).toUpperCase() + justification.slice(1);
}

/**
 * Calculates a weighted score for each sales agent.
 * @param {Array<Object>} salesAgents The list of sales agents.
 * @param {Object} weights The weights for each metric.
 * @returns {Array<Object>} A list of agents with their calculated scores and components.
 */
function calculate_scores(salesAgents, weights) {
  const scores = [];
  const keys = ['performanceScore', 'seniorityMonths', 'targetAchievedPercent', 'activeClients'];

  // Find the min and max for each metric across all agents
  const minMax = {};
  for (const key of keys) {
    const values = salesAgents.map(agent => agent[key]);
    minMax[key] = {
      min: Math.min(...values),
      max: Math.max(...values),
    };
  }

  // Calculate the weighted score for each agent
  for (const agent of salesAgents) {
    let totalScore = 0;
    const components = [];

    for (const key in weights) {
      const normVal = normalize(agent[key], minMax[key].min, minMax[key].max);
      const contribution = normVal * weights[key];
      totalScore += contribution;
      components.push([key, contribution]);
    }
    scores.push({ "id": agent.id, "score": totalScore, "components": components });
  }

  return scores;
}

/**
 * The main function to allocate discounts among sales agents.
 * @param {number} siteKitty The total discount amount to be distributed.
 * @param {Array<Object>} salesAgents A list of sales agent objects with their metrics.
 * @returns {Object} An object containing the list of allocations.
 */
function allocate_discounts(siteKitty, salesAgents) {
  if (!salesAgents || salesAgents.length === 0) {
    return { allocations: [] };
  }
  
  const weights = {
    "performanceScore": 0.4,
    "seniorityMonths": 0.2,
    "targetAchievedPercent": 0.3,
    "activeClients": 0.1
  };

  const scores = calculate_scores(salesAgents, weights);
  const totalScore = scores.reduce((sum, agent) => sum + agent.score, 0);

  const allocations = [];
  let totalAllocated = 0;

  for (const agent of scores) {
    let assigned = 0;
    if (totalScore > 0) {
      assigned = Math.round((agent.score / totalScore) * siteKitty);
    } else {
      // If all scores are zero, distribute the kitty equally
      assigned = Math.round(siteKitty / salesAgents.length);
    }
    
    totalAllocated += assigned;
    const justification = generate_justification(agent.components);
    
    allocations.push({
      "id": agent.id,
      "assignedDiscount": assigned,
      "justification": justification
    });
  }

  // Adjust for any rounding issues to ensure the total allocated equals the site kitty
  let diff = siteKitty - totalAllocated;
  if (diff !== 0 && allocations.length > 0) {
    allocations[0].assignedDiscount += diff; // Add the remainder to the first agent
  }

  return { "allocations": allocations };
}

// Export the main function to be used by app.js
module.exports = {
  allocate_discounts
};