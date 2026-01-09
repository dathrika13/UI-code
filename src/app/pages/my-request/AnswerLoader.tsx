import logo from "/public/03a5e858ae1dfc82c61db2858b3f384f.gif";
import { motion } from "framer-motion";
import loaderIcon from "/loader.gif";
type ProgressProps = {
  creatingTenant?: number;
  Creatingrequest?: number;
  uploadingFile?: number;
  savingMetrics?: number;
  gettingAiAnswer?: number;
  autoFillingAnswer?: number;
};
export default function AnswerLoader({
  progress,
  selectCategory,
}: {
  selectCategory?: string;
  progress?: ProgressProps;
}) {
  const {
    creatingTenant,
    Creatingrequest,
    uploadingFile,
    savingMetrics,
    gettingAiAnswer,
    autoFillingAnswer,
  } = progress ?? {};
  console.log(
    creatingTenant,
    Creatingrequest,
    uploadingFile,
    savingMetrics,
    gettingAiAnswer,
    autoFillingAnswer,
    "100",
  );
  return (
    <>
      <div className="col-12 text-center mt-3">
        <h1 className="">Processing…</h1>
        {/* <div className="fs-6 ">
          Our AI Agents are weaving some Auto-Magic for a smarter, greener
          planet while preparing your responses!
        </div> */}
        <img
          src={loaderIcon}
          // alt="Happy Valentine's Day GIF"
          alt=""
          className="mt-2"
          style={{ width: "150px", height: "100px" }}
        ></img>
      </div>
      {/* progress for creating tenant */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          // minHeight: "100vh", // Centers it vertically relative to the viewport
        }}
      >
        <div style={{ width: "50%" }}>
          {/* {creatingTenant && (
            <div>
              <p>Creating an account for you.</p>
              <div
                style={{
                  width: "100%",
                  background: "#ddd",
                  borderRadius: 5,
                  marginTop: 10,
                }}
              >
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: `${creatingTenant}%` }}
                  transition={{ duration: 0.5 }}
                  style={{
                    height: "10px",
                    background: creatingTenant === 100 ? "#4caf50" : "#2196f3",
                    borderRadius: "5px",
                  }}
                />
              </div>
            </div>
          )} */}

          {/* progress for creating Creatingrequest */}
          <p className="m-0 fs-6">Creating the request.</p>
          <div
            style={{
              width: "100%",
              background: "#ddd",
              borderRadius: 5,
              marginTop: 5,
              marginBottom: 2,
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${Creatingrequest}%` }}
              transition={{ duration: 1.5 }}
              style={{
                height: "15px",
                background: Creatingrequest === 100 ? "#4caf50" : "#2196f3",
                borderRadius: "5px",
              }}
            />
          </div>
          {/* progress for creating uploadingFile */}
          <p className="m-0 mt-2 fs-6">Processing your document.</p>
          <div
            style={{
              width: "100%",
              background: "#ddd",
              borderRadius: 5,
              marginTop: 5,
              marginBottom: 2,
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${uploadingFile}%` }}
              transition={{ duration: 2, delay: 1.5 }} // Delay starts after the first bar completes
              style={{
                height: "15px",
                background: uploadingFile === 100 ? "#4caf50" : "#2196f3",
                borderRadius: "5px",
              }}
            />
          </div>
          {/* progress for creating savingMetrics */}
          {/* <p className="mb-0 mt-2 fs-6">Creating metrics.</p>
          <div
            style={{
              width: "100%",
              background: "#ddd",
              borderRadius: 5,
              marginTop: 5,
              marginBottom: 2,
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${savingMetrics}%` }}
              transition={{ duration: 2.5 }}
              style={{
                height: "15px",
                background: savingMetrics === 100 ? "#4caf50" : "#2196f3",
                borderRadius: "5px",
              }}
            />
          </div> */}
          {/* progress for creating gettingAiAnswer */}
          <p className="mb-0 mt-2 fs-6">
            {selectCategory === "PDF Edit / Processing"
              ? "Updating the logo"
              : "Generating GenAI responses."}
          </p>
          <div
            style={{
              width: "100%",
              background: "#ddd",
              borderRadius: 5,
              marginTop: 5,
              marginBottom: 2,
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: `${gettingAiAnswer}%` }}
              transition={{ duration: 3, delay: 2 }} // Starts after the second bar completes
              style={{
                height: "15px",
                background: gettingAiAnswer === 100 ? "#4caf50" : "#2196f3",
                borderRadius: "5px",
              }}
            />
          </div>
          {/* progress for creating autoFillingAnswer */}
          <p className="mb-0 mt-2 fs-6">
            {selectCategory === "PDF Edit / Processing"
              ? "Generating the updated document"
              : "Auto filling the questionnaire."}
          </p>
          <div
            style={{
              width: "100%",
              background: "#ddd",
              borderRadius: 5,
              marginTop: 5,
              marginBottom: 2,
            }}
          >
            <motion.div
              initial={{ width: "0%" }}
              animate={{
                width: `${autoFillingAnswer ? autoFillingAnswer : gettingAiAnswer === 100 ? 10 : 0}%`,
              }}
              transition={{ duration: 3.5, delay: 5 }} // Starts after the third bar completes
              style={{
                height: "15px",
                background: autoFillingAnswer === 100 ? "#4caf50" : "#4caf50",
                borderRadius: "5px",
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
