import React, {
  FC,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { WithChildren, toAbsoluteUrl } from "../helpers";

const I18N_CONFIG_KEY =
  import.meta.env.REACT_APP_I18N_CONFIG_KEY || "i18nConfig";

type Props = {
  selectedLang: "de" | "en" | "es" | "fr" | "ja" | "zh" | "ar";
  languages: { lang: string; name: string; flag: string }[];
  setLanguage: (lang: string) => void;
};

const languages = [
  {
    lang: "en",
    name: "English",
    flag: toAbsoluteUrl("/media/flags/united-states.svg"),
  },
  {
    lang: "fr",
    name: "French",
    flag: toAbsoluteUrl("/media/flags/france.svg"),
  },
  {
    lang: "de",
    name: "German",
    flag: toAbsoluteUrl("/media/flags/germany.svg"),
  },
  {
    lang: "nl",
    name: "Dutch",
    flag: toAbsoluteUrl("/media/flags/netherlands.svg"),
  },
  {
    lang: "hi",
    name: "Hindi",
    flag: toAbsoluteUrl("/media/flags/india.svg"),
  },
  {
    lang: "es",
    name: "Spanish",
    flag: toAbsoluteUrl("/media/flags/spain.svg"),
  },
  {
    lang: "zh",
    name: "Mandarin",
    flag: toAbsoluteUrl("/media/flags/china.svg"),
  },
  {
    lang: "ar",
    name: "Arabic",
    flag: toAbsoluteUrl("/media/flags/united-arab-emirates.svg"),
  },
  {
    lang: "ja",
    name: "Japanese",
    flag: toAbsoluteUrl("/media/flags/japan.svg"),
  },
  {
    lang: "pt",
    name: "Portuguese",
    flag: toAbsoluteUrl("/media/flags/portugal.svg"),
  },
];

const initialState: Props = {
  selectedLang: "en",
  languages,
  setLanguage: () => {},
};

function getConfig(): Props {
  const ls = localStorage.getItem(I18N_CONFIG_KEY);
  if (ls) {
    try {
      return JSON.parse(ls) as Props;
    } catch (er) {
      console.error(er);
    }
  }
  return initialState;
}

// Side effect

const I18nContext = createContext<Props>(initialState);

const useLang = () => {
  return useContext(I18nContext);
};

const MetronicI18nProvider: FC<WithChildren> = ({ children }) => {
  const [lang, setLang] = useState<Props>(initialState);

  useEffect(() => {
    const lang = getConfig();
    setLang(lang);
    localStorage.getItem("redwoods-token") &&
      updateHTMLDocument(lang.selectedLang, lang.selectedLang === "ar");
  }, []);

  const updateHTMLDocument = (lang: string, isLTR?: boolean) => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", isLTR ? "rtl" : "");
  };

  function setLanguage(lang: string) {
    localStorage.getItem("redwoods-token") &&
      updateHTMLDocument(lang, lang === "ar");
    localStorage.setItem(
      I18N_CONFIG_KEY,
      JSON.stringify({ selectedLang: lang, languages }),
    );
    setLang((prev) => ({ ...prev, selectedLang: lang as any }));
  }

  return (
    <I18nContext.Provider value={{ ...lang, setLanguage, languages }}>
      {children}
    </I18nContext.Provider>
  );
};

export { MetronicI18nProvider, useLang };
