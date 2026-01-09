import axios from "axios";

axios.defaults.baseURL = `${import.meta.env.REACT_APP_API_URL}/insights/api`;
// axios.defaults.baseURL = "http://localhost:8097/api";

export { axios as insightService };
