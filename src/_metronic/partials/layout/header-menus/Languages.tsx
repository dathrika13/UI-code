/* eslint-disable jsx-a11y/anchor-is-valid */
import clsx from "clsx";
import { FC } from "react";
import { useLang } from "../../../i18n/Metronici18n";

const Languages: FC = () => {
  const { selectedLang: lang, languages, setLanguage } = useLang();
  const currentLanguage = languages?.find((x) => x.lang === lang);

  return (
    <div
      className="menu menu-sub menu-sub-dropdown menu-column w-lg-200px w-100 px-5"
      data-kt-menu="true"
    >
      <div className="w-175px py-3">
        {languages?.map((l) => (
          <div
            className="menu-item px-0"
            key={l.lang}
            onClick={() => {
              setLanguage(l.lang);
            }}
          >
            <button
              className={clsx(
                "menu-link d-flex btn btn-sm btn-light w-100 px-5",
                {
                  active: l.lang === currentLanguage?.lang,
                },
              )}
            >
              <span className="symbol symbol-20px me-4">
                <img className="rounded-1" src={l.flag} alt="metronic" />
              </span>
              {l.name}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export { Languages };
