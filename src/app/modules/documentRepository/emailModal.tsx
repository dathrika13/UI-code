import { useMutation } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { Button, Modal, FloatingLabel, Form } from "react-bootstrap";
import { bulkshare, sendEmail } from "./api";
import toast from "react-hot-toast";
import { FormattedMessage, useIntl } from "react-intl";
import { useAuth } from "../auth";
import axios from "axios";
import Select, { StylesConfig } from "react-select"; // Import react-select
const customSelectStyles: StylesConfig<any, false> = {
  menu: (provided) => ({
    ...provided,
    zIndex: 9999, // Ensures dropdown menu appears on top
  }),
  control: (provided) => ({
    ...provided,
    minHeight: "40px", // Optional styling
  }),
};
const accessOptions = [
  { value: "READ", label: "READ" },
  { value: "READ & WRITE", label: "READ & WRITE" },
  { value: "READ & WRITE & DELETE", label: "READ & WRITE & DELETE" },
];

export const EmailModalTemplet = ({
  data,
  setData,
  setSuccessMessage,
  setFailureMessage,
}): JSX.Element => {
  const intl = useIntl();
  const { currentUser } = useAuth();
  const handleClose = () => {
    setData(null);
  };

  // State to store the list of user emails for the current tenant
  const [userEmails, setUserEmails] = useState<
    Array<{ id: number; email: string }>
  >([]);

  // Fetch the list of users for the logged-in tenant
  useEffect(() => {
    if (currentUser?.tenantId) {
      axios
        .get(`https://api.redwoods.life/core/api/users/${currentUser.tenantId}`)
        .then((response) => {
          // Assuming the API returns an object with a "data" array
          setUserEmails(response.data.data);
        })
        .catch((error) => {
          console.error("Error fetching user emails:", error);
        });
    }
  }, [currentUser]);

  const sendEmailMutation = useMutation({
    mutationKey: ["send-email-attachment"],
    mutationFn: sendEmail,
    onSuccess: () => {
      toast.success(
        intl.formatMessage({ id: "Attachment sent successfully!" }),
      );
      // Reset form after successful send
      setFormData((prevState) => ({
        ...prevState,
        accessLevel: "",
      }));
    },
    onError: () => {
      toast.error(intl.formatMessage({ id: "Error in sending attachment" }));
    },
  });

  const [formData, setFormData] = useState<{
    email: string;
    comments: string;
    accessLevel: string;
  }>({
    email: "",
    comments: "",
    accessLevel: "",
  });

  // Update form data for fields other than the email dropdown
  const handleChange = ({ target }) => {
    const { name, value } = target;
    setFormData((state) => ({
      ...state,
      [name]: value,
    }));
  };

  const handleSend = async () => {
    try {
      if (data.length > 1) {
        const { email, accessLevel } = formData;
        const pa: any = [];
        const documentID: any = [];
        data?.forEach((i: any) => {
          documentID.push(i.original.id);
          pa.push({
            id: i?.original?.id,
            created_on: i?.original?.created_on,
            last_updated_on: i?.original?.last_updated_on,
            created_by: i?.original?.created_by,
            last_updated_by: i?.original?.last_updated_by,
            sharedBy: `${currentUser?.firstName}.${currentUser?.lastName}`,
            sharedTo: email.split("@")[0],
            attachmentId: i?.original?.id,
            is_deleted: i?.original?.is_deleted,
            sharedEmailId: email,
            permission: "READ",
          });
        });
        const finalPayload = { documentId: documentID, sharedUsers: pa };
        const res = await bulkshare(finalPayload);
        toast.success(intl.formatMessage({ id: "Files shared successfully" }));
        setData(null);
      } else {
        const { email, comments, accessLevel } = formData;
        const payload: any = {
          documentId: data?.id,
          username: currentUser?.userName,
          description: comments,
          fileName: data?.name,
          fileType: data?.fileType,
          fileUrl: data?.url,
          sharedUsers: [
            {
              sharedEmailId: email,
              permission: "READ",
            },
          ],
        };
        await sendEmailMutation.mutate(payload);
        //toast.success(intl.formatMessage({ id: "File shared successfully" }));
        setFormData((prevState) => ({
          ...prevState,
          accessLevel: "READ", // Reset accessLevel to default after successful send
        }));
        setData(null);
      }
    } catch (err) {
      toast.error(
        intl.formatMessage({
          id: "inactive or invalid mail id",
        }),
      );
    }
  };

  // Disable the SEND button if required fields are empty
  const isSendButtonDisable =
    formData.email === "" ||
    formData.comments === "" ||
    formData.accessLevel !== "";

  return (
    <Modal show={data !== null} onHide={handleClose}>
      <Modal.Header closeButton></Modal.Header>
      <Modal.Body>
        {/* Email dropdown field using react-select */}
        <Form.Group className="mb-3" controlId="exampleForm.ControlSelectEmail">
          <Form.Label>
            <FormattedMessage id="Email address" />
          </Form.Label>
          <Select
            name="email"
            options={userEmails.map((user) => ({
              value: user.email,
              label: user.email,
            }))}
            value={
              formData.email
                ? { value: formData.email, label: formData.email }
                : null
            }
            placeholder={intl.formatMessage({ id: "Select Email" })}
            onChange={(selectedOption) =>
              setFormData((prev) => ({
                ...prev,
                email: selectedOption ? selectedOption.value : "",
              }))
            }
            styles={customSelectStyles}
          />
        </Form.Group>
        <Form.Group className="mb-3" controlId="exampleForm.ControlInput2">
          <FloatingLabel controlId="comments" label="Comments">
            <Form.Control
              as="textarea"
              placeholder={intl.formatMessage({ id: "Leave a comment here" })}
              style={{ height: "80px" }}
              name="comments"
              onChange={handleChange}
            />
          </FloatingLabel>
        </Form.Group>

        {/* Access level dropdown (if needed) */}
        {/* Uncomment below if you want to enable access level selection
        <Form.Group className="mb-3" controlId="exampleForm.accessLevel">
          <Form.Label>
            <FormattedMessage id="Select Access Level" />
          </Form.Label>
          <div className="position-relative">
            <Form.Control
              as="select"
              name="accessLevel"
              onChange={handleChange}
              value={formData.accessLevel}
              className="py-2" // Adjust padding as needed
            >
              <option value="">Please select</option>
              {accessOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Form.Control>
            <div className="select-arrow">
              <svg
                className="position-absolute top-50  me-5 end-0 translate-middle-y"
                style={{ pointerEvents: "none" }}
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M8 10.793l4.096-4.096a.75.75 0 0 1 1.058 1.06l-4.596 4.595a.75.75 0 0 1-1.06 0L2.845 7.757a.75.75 0 1 1 1.06-1.06L8 10.793z" />
              </svg>
            </div>
          </div>
        </Form.Group>
        */}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          <FormattedMessage id="CLOSE" />
        </Button>
        <Button
          disabled={isSendButtonDisable}
          variant="primary"
          onClick={handleSend}
        >
          <FormattedMessage id="SEND" />
        </Button>
      </Modal.Footer>
    </Modal>
  );
};
