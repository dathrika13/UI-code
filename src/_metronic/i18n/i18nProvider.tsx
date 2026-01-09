import { FC, useEffect, useRef } from "react";
import { useLang } from "./Metronici18n";
import { FormattedMessage, IntlProvider, useIntl } from "react-intl";
import "@formatjs/intl-relativetimeformat/polyfill";
import "@formatjs/intl-relativetimeformat/locale-data/en";
import "@formatjs/intl-relativetimeformat/locale-data/de";
import "@formatjs/intl-relativetimeformat/locale-data/es";
import "@formatjs/intl-relativetimeformat/locale-data/fr";
import "@formatjs/intl-relativetimeformat/locale-data/ja";
import "@formatjs/intl-relativetimeformat/locale-data/zh";

import deMessages from "./messages/de.json";
import enMessages from "./messages/en.json";
import esMessages from "./messages/es.json";
import frMessages from "./messages/fr.json";
import jaMessages from "./messages/ja.json";
import zhMessages from "./messages/zh.json";
import arMessages from "./messages/ar.json";
import hiMessage from "./messages/hi.json";
import lnMessage from "./messages/nl.json";
import ptMessage from "./messages/pt.json";

import { WithChildren } from "../helpers";
import { useGetLanguages } from "@/app/api/languages/api";
import { Loader } from "@/app/components/Loader";
import toast from "react-hot-toast";
import { useLogger } from "@/app/hooks/useGroupLogger";
import { useAuth } from "@/app/modules/auth";
import { InjectedErrorBoundary } from "@/ErrorBoundry";
import { useQueryClient } from "@tanstack/react-query";
import Loaders from "@/app/components/loader/Loaders";

const allMessages = {
  de: deMessages,
  en: enMessages,
  es: esMessages,
  fr: frMessages,
  ja: jaMessages,
  zh: zhMessages,
  ar: arMessages,
  hi: hiMessage,
  nl: lnMessage,
  pt: ptMessage,
};

const I18nProvider: FC<WithChildren> = ({ children }) => {
  const { selectedLang: locale } = useLang();
  const preDefinedMessages = allMessages[locale];

  const { currentUser } = useAuth();

  const { data, isLoading } = useGetLanguages({
    tenantId: currentUser?.tenantId,
    languageCode: locale,
  });

  const logger = useLogger("INTL-ERROR");

  const toastId = useRef<string>();

  useEffect(() => {
    if (!isLoading) {
      toastId.current && toast.dismiss(toastId.current);
      return;
    }
  }, [isLoading]);

  const client = useQueryClient();
  console.log(locale, data);
  return (
    <IntlProvider
      fallbackOnEmptyString={true}
      locale={locale}
      messages={{ ...preDefinedMessages, ...data }}
    >
      <InjectedErrorBoundary
        fallback={
          <div className="d-flex flex-column h-100 align-items-center justify-content-center">
            <h1>
              <FormattedMessage id="Error" />:
            </h1>
            <p>
              <kbd>
                <FormattedMessage id="Please do hard refresh" />
              </kbd>{" "}
              <FormattedMessage id="and try again" />
            </p>
          </div>
        }
        client={client}
      >
        {isLoading ? (
          <div className="d-flex align-items-center justify-content-center h-100 w-100">
            <Loaders />
          </div>
        ) : (
          children
        )}
      </InjectedErrorBoundary>
    </IntlProvider>
  );
};

export { I18nProvider };
