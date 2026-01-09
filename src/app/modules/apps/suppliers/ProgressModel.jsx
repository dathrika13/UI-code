import { useEffect, useState } from "react";
import { Modal, ProgressBar, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const initialValues = [
  { value: 0, title: "Accessing Document Repository", duration: 200 },
  { value: 0, title: "Running LLM Engine", duration: 400 },
  { value: 0, title: "Indexing, Chunking and Processing", duration: 600 },
  { value: 0, title: "Parsing, Chunking, and Vectorizing data", duration: 800 },
  { value: 0, title: "Creating structured data", duration: 1000 },
  { value: 0, title: "Finalizing Dashboards", duration: 2000 },
];

const ProgressModel = ({ showModal, handleCloseModal, setT }) => {
  const [isCompleted, setIsCompleted] = useState(false);
  const [progress, setProgress] = useState(initialValues);
  const navigation = useNavigate();

  useEffect(() => {
    if (showModal) {
      const intervals = [];

      progress.forEach((item, index) => {
        const step = 100 / (item.duration / 75); // Adjust step based on duration
        const interval = setInterval(() => {
          setProgress((prevProgress) => {
            const updatedProgress = [...prevProgress];
            if (updatedProgress[index].value < 100) {
              updatedProgress[index].value += step;
              if (updatedProgress[index].value > 100) {
                updatedProgress[index].value = 100;
                clearInterval(interval);
              }
            }
            return updatedProgress;
          });

          // Check if all progress bars reached 100%
          if (progress.every((p) => p.value >= 100)) {
            setIsCompleted(true);
          }
        }, 75);
        intervals.push(interval);
      });

      return () => {
        intervals.forEach(clearInterval);
        setProgress(initialValues);
        setIsCompleted(false);
      };
    } else {
      setProgress(initialValues);
      setIsCompleted(false);
    }
  }, [showModal]);

  const handleOk = () => {
    setT(false);
    setIsCompleted(false);
    setProgress(initialValues);
    handleCloseModal();
    navigation("/tenant/suppliers");
  };

  const variant = [
    "success",
    "success",
    "success",
    "success",
    "success",
    "success",
  ];

  return (
    <Modal
      show={showModal}
      aria-labelledby="contained-modal-title-vcenter"
      centered
    >
      <Modal.Body>
        <div className="px-4">
          {progress.map((item, index) => (
            <div key={index} className="mb-3">
              <div className="text-white mb-1">{item.title}</div>
              <ProgressBar
                now={item.value}
                striped
                animated={item.value < 100}
                className="mb-3"
                variant={variant[index]}
              />
            </div>
          ))}
          {isCompleted ? (
            <p className="text-center mt-2">
              <Button
                style={{ width: "280px", textAlign: "center" }}
                variant="success"
                onClick={handleOk}
              >
                Analysis completed successfully
              </Button>
            </p>
          ) : (
            <p className="text-center mt-4">
              <Button style={{ width: "280px", textAlign: "center" }} disabled>
                Analysis In Progress
              </Button>
            </p>
          )}
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default ProgressModel;
