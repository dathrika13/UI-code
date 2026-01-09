export default function NotesHistory() {
  return (
    <>
      <div className="col-12 mt-10">
        <div className="col-6 ">
          <textarea className="form-control" placeholder="Street 1" />
        </div>
        <div className="col-6 ">
          <a className="btn supplierbtn  mt-5 ">
            <i
              className="bi bi-plus"
              style={{ color: "white", fontSize: "2rem" }}
            ></i>
            Add
          </a>
        </div>
      </div>
    </>
  );
}
