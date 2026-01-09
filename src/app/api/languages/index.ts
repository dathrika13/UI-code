import axios from "axios";

axios.defaults.baseURL = `${import.meta.env.REACT_APP_API_URL}/components`;

//   import.meta.env.BASE_API_URL || "https://623a-103-77-27-28.ngrok-free.app";

// axios.defaults.headers["ngrok-skip-browser-warning"] = "skip-browser-warning";

export { axios as languageService };
