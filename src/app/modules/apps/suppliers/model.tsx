import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import logo from "/OBJECTS.svg";
import { useNavigate } from "react-router-dom";

function Model(props: any) {
  const naviagate = useNavigate();
  const { setShowModel, onCancel } = props;

  const handelClose = () => {
    setShowModel(false);

    naviagate("/tenant/suppliers"); // using optional chaining operator
    onCancel();
  };

  return (
    <>
      <div
        className="modal show"
        style={{ display: "block", position: "initial" }}
      >
        <Modal.Dialog>
          {/* <Modal.Header  >
          <Modal.Title>
          
          </Modal.Title>
        </Modal.Header> */}

          <Modal.Body>
            <>
              <div>
                <img style={{ width: "100%" }} src={logo}></img>
              </div>
              <div className="row mt-20">
                <h1 className="text-center">
                  Email Invitation Sent Successfully
                </h1>
                <p className="text-center fw-light">
                  Option to display any note here with link
                </p>
              </div>
              <div className="  d-flex justify-content-center mt-10">
                <Button variant="secondary" onClick={handelClose}>
                  ok
                </Button>
              </div>
            </>
          </Modal.Body>

          {/* <Modal.Footer className="  d-flex justify-content-center">
            
            
        
        </Modal.Footer> */}
        </Modal.Dialog>
      </div>
    </>
  );
}

export default Model;
