import { FC } from "react";
import { KTIcon } from "../../../../../../_metronic/helpers";
import { CardsWidget77 } from "../../../../../../_metronic/partials/widgets";
import { useIntl } from "react-intl";

const Step5: FC = () => {
  const intl = useIntl();
  return (
    <div className="w-100">
      <div className="pb-8 pb-lg-10">
        <h2 className="fw-bolder text-dark">
          {intl.formatMessage({ id: "Your Are Done!" })}
        </h2>

        <div className="text-gray-400 fw-bold fs-6">
          {intl.formatMessage({ id: "If you need subscription, please" })}
          <a
            href="https://redwoods.ai/#/page/pricing"
            target="_blank"
            className="link-primary fw-bolder"
            rel="noreferrer"
          >
            {" "}
            {intl.formatMessage({ id: "Redwoods Pricing Model" })}
          </a>
          .
        </div>
      </div>

      <div className="mb-0">
        <div className="fs-6 text-gray-600 mb-5">
          {intl.formatMessage({
            id: "Writing headlines for blog posts is as much an art as it is a science and probably warrants its own post, but for all advise is with what works for your great & amazing audience.",
          })}
        </div>

        <CardsWidget77 className="h-md-50 mb-5 mb-xl-10" />

        <div className="notice d-flex bg-light-warning rounded border-warning border border-dashed p-6">
          <KTIcon
            iconName="information-5"
            className="fs-2tx text-warning me-4"
          />
          <div className="d-flex flex-stack flex-grow-1">
            <div className="fw-bold">
              <h4 className="text-gray-800 fw-bolder">
                {intl.formatMessage({ id: "We need your attention!" })}
              </h4>
              <div className="fs-6 text-gray-600">
                {intl.formatMessage({
                  id: "To start using our great tools like What If analysis & ESG Insights.",
                })}

                <a
                  href="https://redwoods.ai/#/page/contactus"
                  className="fw-bolder"
                >
                  {" "}
                  {intl.formatMessage({ id: "Contact us" })}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { Step5 };
