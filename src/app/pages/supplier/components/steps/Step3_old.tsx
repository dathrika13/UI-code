import { ErrorMessage, Field } from "formik";
import { FormikInput } from "../../../../components";

export const Step3 = () => {
  return (
    <div className="w-100">
      <div className="d-flex justify-content-between">
        <div className="p-3 bg-gray-200 rounded">
          <img
            src="https://s3-alpha-sig.figma.com/img/fd4c/b935/10f8b84f396f7908ef3c5896d7252713?Expires=1700438400&Signature=Rcd~TQIpU33lCK5yF1vCz44l1AMJaj9mVn3GdZajLP19oEUyEFnquLmh2pGTS0xBo6dDpSPYuBiFE9kwHmvvftAUHUIrlTIaVKhvLW6Np1bvvvTEL7C-tpm9uQhlLFYlotJAeOm0AAk4EsvrbaxydMtZGanHJRMkyWPknnm5ehK8ZBXJIVBfoRXOcEg2My7q0Sbjf5Kps~VuI2OEEBT2YFQIwQekSkBnqZfT6otqMPkOW4NWg6NXUzbqTnYDhiSHqTlEuAdDwUpOWdVCtXlB6eoQV~nmcHaO6A7nniqfWLPoaqoxCZDDVPqdgzSn5RE4Q36gDB0Zbse5qmIvfiHmfg__&Key-Pair-Id=APKAQ4GOSFWCVNEHN3O4"
            alt="Logo"
            className="w-100px rounded-circle"
          />
        </div>
        <div className="ms-8">
          <p className="fs-3 fw-bold mb-2">Exxon Mobil</p>
          <span className="text-muted">
            Publicly traded international oil and gas companies
          </span>
          <div className="border border-dashed rounded mt-4 mw-50 py-1 px-4 d-flex align-items-center flex-column">
            <p className="fw-bold mb-1">Feb 6, 2021</p>
            <span className="text-muted">Supplier since</span>
          </div>
        </div>
        <div className="border ms-auto p-4 w-40 border-dashed rounded ">
          <span className="fw-bold fs-4">Address</span>
          <div className="mt-1 text-gray-600">
            <p className="m-0">Ap #285-7193 Ullamcorper Avenue</p>
            <p className="m-0">Amesbury HI 93373</p>
            <p className="m-0">United States</p>
          </div>
        </div>
      </div>
      <div className="separator my-8"></div>
      <div>
        <p className="fs-2 fw-bold mb-1">Contact Details</p>
        <div className="text-muted fs-5">
          If you need more info, please check out
          <a href="#" className="link-primary fw-bolder">
            {" "}
            FAQ Page
          </a>
        </div>
        <div className="mt-6">
          <div className="row">
            <div className="col-6">
              <FormikInput
                label="First Name"
                name="supplierFirstName"
                required={true}
                placeHolder="William"
                type="text"
              />
            </div>
            <div className="col-6">
              <FormikInput
                label="Last Name"
                name="supplierLastName"
                required={true}
                placeHolder="Benjamin"
                type="text"
              />
            </div>
          </div>
          <div className="row mt-4">
            <div className="col-6">
              <FormikInput
                label="Primary Email"
                name="supplierPrimaryEmail"
                placeHolder="bwilliam@exxonmobil.com"
                type="email"
              />
            </div>
            <div className="col-6">
              <label className="form-label">Secondary Email</label>
              <Field
                type="text"
                className="form-control form-control-solid"
                name="supplierSecondaryEmail"
              />
              <div className="text-danger mt-2">
                <ErrorMessage name="supplierSecondaryEmail" />
              </div>
            </div>
          </div>
          <div className="row mt-4">
            <div className="col-6">
              <label className="form-label">Phone number</label>
              <Field
                type="text"
                name="supplierPhoneNumber"
                className="form-control form-control-solid"
              />
              <div className="text-danger mt-2">
                <ErrorMessage name="supplierPhoneNumber" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
