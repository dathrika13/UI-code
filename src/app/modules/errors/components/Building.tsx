import { FC } from "react";
import { toAbsoluteUrl } from "../../../../_metronic/helpers";
import { useIntl } from "react-intl";

export const UnderConstruction: FC = () => {
  const intl = useIntl();

  return (
    <div className="d-flex flex-column align-items-center justify-content-center">
      {/* begin::Title */}
      <h1 className="fw-bolder fs-2hx text-gray-900 mb-4">
        {intl.formatMessage({ id: "We're building this space!" })}
      </h1>
      {/* end::Title */}

      {/* begin::Text */}
      <div className="fw-semibold fs-6 text-gray-500 mb-7">
        {intl.formatMessage({ id: "Please come back later to see this page" })}
      </div>
      {/* end::Text */}

      {/* begin::Illustration */}
      <div className="mb-3">
        <img
          src={toAbsoluteUrl("/media/illustrations/sigma-1/9.png")}
          className="mw-100 mh-400px theme-light-show"
          alt=""
        />
        <img
          src={toAbsoluteUrl("/media/illustrations/sigma-1/9-dark.png")}
          className="mw-100 mh-400px theme-dark-show"
          alt=""
        />
      </div>
      {/* end::Illustration */}
    </div>
  );
};
