import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/dashboard/stats");
  return response.data.data;
};

export const getWeeklyData = async () => {
  const response = await api.get("/dashboard/weekly");
  return response.data.data;
};

export const getHourlyData = async () => {
  const response = await api.get("/dashboard/hourly");
  return response.data.data;
};

export const getCategoryData = async () => {
  const response = await api.get("/dashboard/categories");
  return response.data.data;
};