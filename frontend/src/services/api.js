// API Service for TranspoVision
// Handles all API calls to the backend

const API_BASE = "/api";

// ============ VEHICLES API ============

export async function getVehicles() {
  const res = await fetch(`${API_BASE}/vehicles`);
  
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  
  const text = await res.text();
  if (!text) {
    return []; // Return empty array if no content
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to fetch vehicles');
    return data.data || [];
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server');
  }
}

export async function getVehicle(id) {
  const res = await fetch(`${API_BASE}/vehicles/${id}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch vehicle');
  return data.data;
}

export async function createVehicle(vehicle) {
  const res = await fetch(`${API_BASE}/vehicles`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vehicle)
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
  }
  
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to create vehicle');
    return data.data;
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server: ' + err.message);
  }
}

export async function updateVehicle(id, vehicle) {
  const res = await fetch(`${API_BASE}/vehicles/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(vehicle)
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
  }
  
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to update vehicle');
    return data.data;
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server: ' + err.message);
  }
}

export async function deleteVehicle(id) {
  const res = await fetch(`${API_BASE}/vehicles/${id}`, {
    method: 'DELETE'
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    try {
      const errorData = JSON.parse(errorText);
      throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
    } catch {
      throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
    }
  }
  
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to delete vehicle');
  return data;
}

// ============ ALERTS API ============

export async function getAlerts(resolved = null) {
  let url = `${API_BASE}/alerts`;
  if (resolved !== null && resolved !== undefined) {
    // Convert boolean to string for query parameter
    url += `?resolved=${resolved === true || resolved === 'true' ? 'true' : 'false'}`;
  }
  const res = await fetch(url);
  
  if (!res.ok) {
    throw new Error(`HTTP error! status: ${res.status}`);
  }
  
  const text = await res.text();
  if (!text) {
    return []; // Return empty array if no content
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to fetch alerts');
    return data.data || [];
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server');
  }
}

export async function getAlert(id) {
  const res = await fetch(`${API_BASE}/alerts/${id}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch alert');
  return data.data;
}

export async function createAlert(alert) {
  const res = await fetch(`${API_BASE}/alerts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(alert)
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
  }
  
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to create alert');
    return data.data;
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server: ' + err.message);
  }
}

export async function updateAlert(id, alert) {
  const res = await fetch(`${API_BASE}/alerts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(alert)
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
  }
  
  const text = await res.text();
  if (!text) {
    throw new Error('Empty response from server');
  }
  
  try {
    const data = JSON.parse(text);
    if (!data.success) throw new Error(data.error || 'Failed to update alert');
    return data.data;
  } catch (err) {
    console.error('JSON parse error:', err, 'Response text:', text);
    throw new Error('Invalid response from server: ' + err.message);
  }
}

export async function deleteAlert(id) {
  const res = await fetch(`${API_BASE}/alerts/${id}`, {
    method: 'DELETE'
  });
  
  if (!res.ok) {
    const errorText = await res.text().catch(() => 'Unknown error');
    try {
      const errorData = JSON.parse(errorText);
      throw new Error(errorData.error || `HTTP error! status: ${res.status}`);
    } catch {
      throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
    }
  }
  
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to delete alert');
  return data;
}

// ============ HEALTH CHECK ============

export async function healthCheck() {
  try {
    const res = await fetch("/health");
    return await res.json();
  } catch (err) {
    throw new Error("Backend server is not responding.");
  }
}
