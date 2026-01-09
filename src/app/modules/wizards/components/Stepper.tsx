import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { KTIcon } from "../../../../_metronic/helpers";
import { StepperComponent } from "../../../../_metronic/assets/ts/components";
import { Form, Formik, FormikValues, FormikHelpers } from "formik";
import * as yup from "yup";
import clsx from "clsx";

interface Props {
  titles: { title: string; subTitle?: string }[];
  selectedIndex: number;
  initialIndex?: number;
  content: React.ReactNode[];
  schema: yup.ObjectSchema<yup.AnyObject>[];
  initialValues?: FormikValues;
  onSubmit?: (value: FormikValues, stepper?: StepperComponent) => void;
  isLoading?: boolean;
  onNext?: (stepper?: StepperComponent) => void;
  onPrev?: (stepper?: StepperComponent) => void;
  showNavButtons?: boolean;
}

const Stepper = forwardRef<{ stepper: StepperComponent | null }, Props>(
  (
    {
      titles,
      selectedIndex,
      initialIndex,
      content,
      schema,
      initialValues,
      onSubmit,
      isLoading,
      onNext,
      onPrev,
      showNavButtons = true,
    },
    ref
  ) => {
    const stepperRef = useRef<HTMLDivElement | null>(null);
    const [stepper, setStepper] = useState<StepperComponent | null>(null);
    const [currentSchema, setCurrentSchema] = useState(schema[0]);
    const [initValues] = useState<FormikValues>(initialValues ?? {});

    const loadStepper = () => {
      setStepper(
        StepperComponent.createInsance(stepperRef.current as HTMLDivElement)
      );
    };

    useImperativeHandle(ref, () => ({
      stepper: stepper,
    }));

    const prevStep = () => {
      if (!stepper) {
        return;
      }

      if (onPrev) {
        onPrev(stepper);
      } else {
        stepper.goPrev();
      }

      setCurrentSchema(schema[stepper.currentStepIndex - 1]);
    };

    const submitStep = (
      values: FormikValues,
      actions: FormikHelpers<FormikValues>
    ) => {
      if (!stepper) {
        return;
      }

      if (stepper.currentStepIndex !== stepper.totalStepsNumber) {
        if (onNext) {
          onNext(stepper);
        } else {
          stepper.goNext();
        }
      } else {
        onSubmit?.(values, stepper);
        actions.resetForm();
      }

      setCurrentSchema(schema[stepper.currentStepIndex - 1]);
    };

    useEffect(() => {
      if (!stepperRef.current) {
        return;
      }

      loadStepper();
    }, [stepperRef]);

    return (
      <div
        ref={stepperRef}
        className="stepper stepper-pills stepper-column d-flex flex-column flex-xl-row flex-row-fluid"
        id="kt_create_account_stepper"
      >
        {/* begin::Aside*/}
        <div className="card d-flex justify-content-center justify-content-xl-start flex-row-auto w-100 w-xl-300px me-9">
          {/* begin::Wrapper*/}
          <div className="card-body px-6 px-lg-8 py-20">
            {/* begin::Nav*/}
            <div className="stepper-nav">
              {titles.map((title, index) => {
                const isEnd = titles.length - 1 === index;
                const isCurrent =
                  selectedIndex === index || initialIndex === index;
                return (
                  <div
                    className={clsx("stepper-item", { current: isCurrent })}
                    data-kt-stepper-element="nav"
                    key={index}
                  >
                    {/* begin::Wrapper*/}
                    <div className="stepper-wrapper">
                      {/* begin::Icon*/}
                      <div className="stepper-icon w-40px h-40px">
                        <i className="stepper-check fas fa-check"></i>
                        <span className="stepper-number">{index + 1}</span>
                      </div>
                      {/* end::Icon*/}

                      {/* begin::Label*/}
                      <div className="stepper-label">
                        <h3 className="stepper-title">{title.title}</h3>

                        <div className="stepper-desc fw-semibold">
                          {title.subTitle}
                        </div>
                      </div>
                      {/* end::Label*/}
                    </div>
                    {/* end::Wrapper*/}

                    {/* begin::Line*/}
                    {!isEnd && <div className="stepper-line h-40px"></div>}
                    {/* end::Line*/}
                  </div>
                );
              })}
              {/* begin::Step 1*/}
              {/* end::Step 1*/}
            </div>
            {/* end::Nav*/}
          </div>
          {/* end::Wrapper*/}
        </div>
        {/* begin::Aside*/}

        <div className="d-flex flex-row-fluid flex-center bg-body rounded">
          <Formik
            validationSchema={currentSchema}
            initialValues={initValues}
            onSubmit={submitStep}
          >
            {() => (
              <Form
                className="py-20 w-100 w-xl-1000px px-9"
                noValidate
                id="kt_create_account_form"
              >
                {content.map((item, index) => {
                  return (
                    <div
                      className={selectedIndex === index ? "current" : ""}
                      key={index}
                      data-kt-stepper-element="content"
                    >
                      {item}
                    </div>
                  );
                })}
                {showNavButtons && (
                  <div className="d-flex flex-stack pt-10">
                    <div className="mr-2">
                      <button
                        onClick={prevStep}
                        type="button"
                        className="btn btn-lg btn-light-primary me-3"
                        data-kt-stepper-action="previous"
                      >
                        <KTIcon iconName="arrow-left" className="fs-4 me-1" />
                        Back
                      </button>
                    </div>

                    <div>
                      <button
                        type="submit"
                        data-kt-indicator={isLoading ? "on" : "off"}
                        className="btn btn-lg btn-primary me-3"
                      >
                        {!isLoading ? (
                          <span className="indicator-label">
                            {stepper?.currentStepIndex !==
                              stepper?.totalStepsNumber && "Continue"}
                            {stepper?.currentStepIndex ===
                              stepper?.totalStepsNumber! && "Submit"}
                            <KTIcon
                              iconName="arrow-right"
                              className="fs-3 ms-2 me-0"
                            />
                          </span>
                        ) : (
                          <span className="indicator-progress">
                            Submitting...
                            <span className="spinner-border spinner-border-sm align-middle ms-2"></span>
                          </span>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </Form>
            )}
          </Formik>
        </div>
      </div>
    );
  }
);

export { Stepper };
