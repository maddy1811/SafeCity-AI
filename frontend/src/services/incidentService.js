import api from "./api";

export const getIncidents = async (params = {}) => {
  const response = await api.get("/incidents", { params });
  // Paginated response: data is the items array, pagination metadata in response.data.pagination
  return response.data.data;
};

export const createIncident = async (data) => {
  const response = await api.post("/incidents", data);
  return response.data.data;
};

export const updateIncident = async (id, data) => {
  const response = await api.put(`/incidents/${id}`, data);
  return response.data.data;
};

export const deleteIncident = async (id) => {
  const response = await api.delete(`/incidents/${id}`);
  return response.data;
};

export const getMapIncidents = async (params = {}) => {
  const response = await api.get("/incidents/map", { params });
  return response.data.data;
};

export const uploadEvidence = async (incidentId, files) => {
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));
  const response = await api.post(`/incidents/${incidentId}/evidence`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.data;
};
