const API_BASE_URL = "http://127.0.0.1:8000";

// Get all spare parts
export const getSpareParts = async () => {
  const response = await fetch(`${API_BASE_URL}/spare-parts/`);

  if (!response.ok) {
    throw new Error("Failed to fetch spare parts");
  }

  return response.json();
};

// Add a new spare part
export const addSparePart = async (part) => {
  const response = await fetch(`${API_BASE_URL}/spare-parts/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(part),
  });

  if (!response.ok) {
    throw new Error("Failed to add spare part");
  }

  return response.json();
};

// Update a spare part
export const updateSparePart = async (id, part) => {
  const response = await fetch(`${API_BASE_URL}/spare-parts/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(part),
  });

  if (!response.ok) {
    throw new Error("Failed to update spare part");
  }

  return response.json();
};

// Delete a spare part
export const deleteSparePart = async (id) => {
  const response = await fetch(`${API_BASE_URL}/spare-parts/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete spare part");
  }

  return response.json();
};
export const getDemandForecast = async (sparePartId) => {
  const response = await fetch(
    `${API_BASE_URL}/demand/forecast/${sparePartId}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw {
      response: {
        data: error
      }
    };
  }

  return response.json();
};
export const sendChatMessage = async (message) => {
  const response = await fetch(`${API_BASE_URL}/ai/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ message }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Unable to get AI response");
  }

  return response.json();
};