import { api } from "./client";
const get = async (url, params) => (await api.get(url, { params })).data;
const post = async (url, data) => (await api.post(url, data)).data;
export const login = (payload) => post("/auth/login", payload);
export const me = () => get("/auth/me");
export const getTickets = (params) => get("/tickets", params);
export const getTicket = (id) => get("/tickets/" + id);
export const createTicket = (payload) => post("/tickets", payload);
export const updateTicket = async (id, payload) =>
  (await api.patch("/tickets/" + id, payload)).data;
export const getComments = (id) => get("/tickets/" + id + "/comments");
export const addComment = (id, body) =>
  post("/tickets/" + id + "/comments", { body });
export const getCategories = () => get("/categories");
export const getAgents = () => get("/agents");
export const getDashboard = () => get("/dashboard");
export const getAudit = () => get("/audit");
