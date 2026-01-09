export default function ContactPersion() {
  return (
    <>
      <div className="col-12 d-flex flex-wrap gap-5 mt-10 ">
        <div>
          <div className="fs-3 text-secondary-emphasis">First Name</div>
          <input type="text" className="form-control" />
        </div>
        <div>
          <div className="fs-3 text-secondary-emphasis">Last Name</div>
          <input type="text" className="form-control" />
        </div>
        <div>
          <div className="fs-3 text-secondary-emphasis">Email Address</div>
          <input type="text" className="form-control" />
        </div>
        <div>
          <div className="fs-3 text-secondary-emphasis">Work Phone</div>
          <input type="text" className="form-control" />
        </div>
        <div>
          <div className="fs-3 text-secondary-emphasis">Mobile Phone</div>
          <input type="text" className="form-control" />
        </div>
        <div className="form-check form-check-custom form-check-success form-check-solid mt-7">
          <input
            className="form-check-input w-40px h-40px"
            type="checkbox"
            value=""
            checked
          />
        </div>
      </div>
    </>
  );
}
