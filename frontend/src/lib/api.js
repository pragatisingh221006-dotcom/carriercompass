import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, withCredentials: true });

export const PROFILE_KEY = "career_compass_profile_id";

export const getProfileId = () => localStorage.getItem(PROFILE_KEY);
export const setProfileId = (id) => localStorage.setItem(PROFILE_KEY, id);
export const clearProfileId = () => localStorage.removeItem(PROFILE_KEY);

export const fetchCareers = () => api.get("/careers").then((r) => r.data);
export const fetchCareer = (id) => api.get(`/careers/${id}`).then((r) => r.data);
export const createProfile = (data) => api.post("/profile", data).then((r) => r.data);
export const getProfile = (id) => api.get(`/profile/${id}`).then((r) => r.data);
export const updateProfile = (id, data) => api.patch(`/profile/${id}`, data).then((r) => r.data);
export const uploadResume = (id, file) => {
  const form = new FormData();
  form.append("file", file);
  return api
    .post(`/profile/${id}/resume`, form, { headers: { "Content-Type": "multipart/form-data" } })
    .then((r) => r.data);
};
export const analyze = (profile_id, career_id, custom_career_title = "") =>
  api.post("/analyze", { profile_id, career_id, custom_career_title }).then((r) => r.data);
export const updateProgress = (id, step_id, completed) =>
  api.post(`/profile/${id}/progress`, { step_id, completed }).then((r) => r.data);
export const fetchEvents = (id) => api.get(`/profile/${id}/events`).then((r) => r.data);
