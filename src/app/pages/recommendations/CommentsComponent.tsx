import { useAuth } from "@/app/modules/auth";
import React, { useState } from "react";
import { addComment, getComment } from "./api";
import { useQuery } from "@tanstack/react-query";
import { IoIosCloseCircleOutline } from "react-icons/io";

const CommentsComponent = ({
  setOpenCommnet,
  recomendid,
}: {
  setOpenCommnet?: any;
  recomendid?: any;
}) => {
  const [message, setMessage] = useState("");
  const { currentUser } = useAuth();

  const {
    data: GetRecommenadtion,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["fetch-getcomment", recomendid],
    queryFn: () => getComment(recomendid),
  });

  const addComments = async () => {
    const param = {
      recommendationId: recomendid,
      tenantId: currentUser?.tenantId,
      userId: currentUser?.userId,
      comment: message,
    };

    await addComment(param);
    setMessage("");
    refetch();
  };

  return (
    <div className="card shadow w-100">
      {/* Header Section */}
      <div className="d-flex justify-content-between border-bottom border-4 p-3">
        <div className="d-flex align-items-center">
          <div
            className="rounded-circle text-white shadow-1-strong me-3 d-flex align-items-center justify-content-center"
            style={{
              width: "30px",
              height: "30px",
              backgroundColor: "purple",
              fontWeight: "bold",
              fontSize: "11px",
            }}
          >
            {currentUser?.firstName.charAt(0)}
            {currentUser?.lastName.charAt(0)}
          </div>
          <a className="fw-bold text-primary mb-1 gap-1 fs-8">
            {`${currentUser?.firstName} ${currentUser?.lastName}`}
          </a>
        </div>
        <div className="p-1 fs-1 text-secondery">
          <IoIosCloseCircleOutline
            className="cursor-pointer"
            onClick={() => setOpenCommnet(false)}
          />
        </div>
      </div>

      {/* List of Comments */}
      <div
        className="card-body"
        style={{ maxHeight: "337px", overflowY: "auto" }}
      >
        {GetRecommenadtion?.data?.length > 0 &&
          GetRecommenadtion.data.map((ele, index) => (
            <div key={index} className="mt-4">
              <div className="d-flex flex-start align-items-center">
                <div
                  className="rounded-circle text-white shadow-1-strong me-3 d-flex align-items-center justify-content-center"
                  style={{
                    width: "30px",
                    height: "30px",
                    backgroundColor: "gray",
                    fontWeight: "bold",
                    fontSize: "11px",
                  }}
                >
                  {ele.user.charAt(0)}
                </div>
                <div>
                  <h6 className="fw-bold text-primary mb-1 fs-8">
                    {ele.user.replace(".", " ")}
                  </h6>
                </div>
              </div>
              <p className="mt-2 mb-2 pb-2">{ele.comment}</p>
              <p className="text-muted me-3 small mb-0">{ele.datetime}</p>
            </div>
          ))}
      </div>

      {/* Comment Input Section */}
      <div
        className="card-footer py-3 border-0"
        style={{ backgroundColor: "#f8f9fa" }}
      >
        <div className="d-flex flex-start w-100 align-items-center">
          <div className="form-outline w-100 me-2">
            <input
              className="form-control"
              type="text"
              id="textInputExample"
              style={{ background: "#fff" }}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="@mention or reply"
            />
          </div>
          {message && (
            <div className="float-end mt-2 pt-1 d-flex" onClick={addComments}>
              <i className="fas fa-paper-plane ms-2 my-2 mx-2 text-primary"></i>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CommentsComponent;
