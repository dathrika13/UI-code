import axios from "axios";

const API_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components`;

export const getTimeLineData = async (ele) => {
  const response = await axios.get(
    `${API_BASE_URL}/audit/history?objectId=${ele[0]}&objectType=${ele[1]}`,
  );
  return response.data;
};
