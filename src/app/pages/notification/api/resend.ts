import axios from "axios";
import { useMutation } from "@tanstack/react-query";
import ejs from "ejs";
const RESEND_BASE_URL = `${import.meta.env.REACT_APP_API_URL}/components/`;
// const RESEND_BASE_URL = "https://api.redwoods.life/components/";
const template = ejs;
const transformHTML = (html: string, data: { name: string }): string => {
  const rendered = ejs.render(html, data, {
    beautify: true,
    openDelimiter: "[",
    closeDelimiter: "]",
    delimiter: "?",
  });
  return rendered;
};

export const useSendEmail = () => {
  return useMutation({
    mutationKey: ["resend-api"],
    mutationFn: async (data: {
      to: string;
      from: string;
      body: string;
      bcc: string[] | string;
      cc: string[] | string;
      name: string;
      sub?: string;
    }) => {
      const _data = { ...data, bcc: data.bcc[0], cc: data.cc[0] };
      const transformedHTML = transformHTML(data.body, { name: data.name });
      _data["body"] = transformedHTML;
      return await axios.post(`${RESEND_BASE_URL}send-email`, _data, {
        headers: {
          "Content-Type": "application/json",
        },
      });
    },
  });
};
