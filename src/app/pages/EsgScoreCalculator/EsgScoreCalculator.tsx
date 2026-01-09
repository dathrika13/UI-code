import React, { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { Loader } from "../../components/Loader";
import {
  ColumnConfiguration,
  Props,
  SortDirection,
} from "../../components/TableGrid/types";
import noRecordsImg from "../../../../public/No Records Found.svg";
import { EsgCalculator } from "../../modules/formDesigner/types";
import { TableGridComponent } from "../../components/TableGrid";
import { useQuery } from "@tanstack/react-query";
import {
  deleteEsgScore,
  getEsgScoreList,
  useCreateEsgScore,
  useUpdateEsgScoreUpdate,
} from "./api";
import { Formik, Form as FormikForm } from "formik";
import { FormikInput } from "../../components";
import { FormattedMessage, useIntl } from "react-intl";

const EsgScoreCalculator = () => {
  const intl = useIntl();

  const navigate = useNavigate();
  const [esgScoreUpdate, setEsgScoreUpdate] = useState<EsgCalculator | null>(
    null,
  );

  const {
    data: updateData,
    isPending: isLoadingUpdate,
    mutateAsync: updateRowdataEsg,
  } = useUpdateEsgScoreUpdate();
  const [showModal, setShowModal] = useState(false);
  const {
    isError,
    isLoading,
    data: esgListData,
  } = useQuery({ queryKey: ["get-esg-score-data"], queryFn: getEsgScoreList });

  const [showModalDelete, setShowModalDelete] = useState(false);
  const [deleteSelectedRow, setDeleteSelectedRow] = useState(null);

  const {
    data: EsgScorePostData,
    isPending: EsgScorePostDataLoading,
    mutateAsync,
  } = useCreateEsgScore();

  const goBacktoCalculators = () => {
    navigate("/setup/calculator");
  };
  const addScoreModal = () => {
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
    setShowModalDelete(false);
    setDeleteSelectedRow(null);
    setEsgScoreUpdate(null);
  };

  const deleteEsgScoreRow = async (id: any) => {
    setShowModalDelete(true);
    setDeleteSelectedRow(id);
  };

  const deleteEsgScoreRowWithId = async () => {
    const deletedRowData = await deleteEsgScore(deleteSelectedRow);
    // await getEsgScoreList();
    setShowModalDelete(false);
  };

  const updateEsgScoreRow = (item) => {
    setEsgScoreUpdate(item);
    setShowModal(true);
  };
  const dummydata = [
    {
      id: 1,
      trancparencyFactor: "18.75",
      metarialityFactor: "62.50",
      sentimentFactor: "19.09",
    },
    {
      id: 2,
      trancparencyFactor: "11.05",
      metarialityFactor: "62.50",
      sentimentFactor: "19.09",
    },
    {
      id: 3,
      trancparencyFactor: "15.09",
      metarialityFactor: "62.50",
      sentimentFactor: "19.09",
    },
  ];

  const columnConfig: ColumnConfiguration<EsgCalculator>[] = [
    {
      id: "trancparencyFactor",
      title: "Trancparency Factor",
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.trancparencyFactor}</span>;
      },
      size: 100,
    },
    {
      id: "metarialityFactor",
      title: "Metariality Factor",
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.metarialityFactor}</span>;
      },
      size: 100,
    },
    {
      id: "sentimentFactor",
      title: "Sentiment Factor",
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return <span>{item.sentimentFactor}</span>;
      },
      size: 100,
    },
    {
      id: "id",
      title: "Actions",
      render: function (item, items, index, isLoading) {
        if (isLoading) return <span>--</span>;
        return (
          <div className="d-flex justify-content-around">
            <i
              className="bi bi-pencil-fill cursor-pointer"
              onClick={() => updateEsgScoreRow(item)}
            ></i>
            {/* <p onClick={() => viewEsgScoreRow(item.id)}>View</p> */}
            <i
              className="bi bi-trash text-danger cursor-pointer"
              onClick={() => deleteEsgScoreRow(item.id)}
            ></i>
          </div>
        );
      },
      size: 20,
    },
  ];

  const tableProps: Props<EsgCalculator> = {
    //replace here dummydata to --> esgListData
    items: esgListData ?? [],
    columnConfig,
    isLoading: isLoading,
    isError: isError,
    // messages: {
    //   error: <FormattedMessage id="ERROR IN LOADING LIST" />,
    //   empty: <FormattedMessage id="NO LIST AVAILABLE" />,
    // },

    messages: {
      error: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
      empty: (
        <>
          <img src={noRecordsImg} alt="Please Add Records To Display Here" />
          <h3>{intl.formatMessage({ id: "No Records Found" })}</h3>
        </>
      ),
    },

    Pagination: false,
    initialSort: {
      column: "trancparencyFactor",
      direction: SortDirection.DESC,
    },
  };

  return (
    <>
      <div className="d-flex justify-content-between">
        <Button onClick={goBacktoCalculators}>Back</Button>
        <Button onClick={addScoreModal}>Add +</Button>
      </div>
      <>
        <Modal
          aria-labelledby="contained-modal-title-vcenter"
          centered
          show={showModal}
          onHide={handleCloseModal}
        >
          <Modal.Header closeButton>
            {" "}
            <Modal.Title>
              {esgScoreUpdate !== null ? "Upadte ESG Score" : "ESG Score"}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <Formik
              initialValues={{
                trancparencyFactor:
                  (esgScoreUpdate?.trancparencyFactor as string) || "",
                metarialityFactor:
                  (esgScoreUpdate?.metarialityFactor as string) || "",
                sentimentFactor:
                  (esgScoreUpdate?.sentimentFactor as string) || "",
              }}
              onSubmit={async (values, helper) => {
                if (esgScoreUpdate === null || esgScoreUpdate === undefined) {
                  try {
                    await mutateAsync(values);
                    helper.resetForm();
                  } catch (error) {}
                } else {
                  try {
                    const data = {
                      id: esgScoreUpdate?.id,
                      ...values,
                    };
                    await updateRowdataEsg(data);
                    helper.resetForm();
                    setEsgScoreUpdate(null);
                  } catch (error) {}
                }
              }}
            >
              {({ setFieldValue, values }) => {
                return (
                  <FormikForm autoComplete="off">
                    <FormikInput
                      name="trancparencyFactor"
                      placeHolder="Trancparency Factor"
                      label="Trancparency Factor"
                      type="number"
                      containerClassName=" m-4"
                      labelClassName="me-2"
                      // className="border-"
                      required
                    />
                    <FormikInput
                      name="metarialityFactor"
                      placeHolder="Metariality Factor"
                      label="Metariality Factor"
                      type="number"
                      containerClassName="m-4"
                      labelClassName="me-2"
                      // className="border-"
                      required
                    />
                    <FormikInput
                      name="sentimentFactor"
                      placeHolder="Sentiment Factor"
                      label="Sentiment Factor"
                      type="number"
                      containerClassName="m-4"
                      labelClassName="me-2"
                      // className="border-"
                      required
                    />
                    <div className="d-flex flex-row-reverse">
                      <Button variant="secondary" onClick={handleCloseModal}>
                        <FormattedMessage id="CANCEL" />
                      </Button>
                      <Button
                        type="submit"
                        style={{ marginRight: 10 }}
                        variant="primary"
                      >
                        <FormattedMessage id="SAVE" />
                      </Button>
                    </div>
                  </FormikForm>
                );
              }}
            </Formik>
          </Modal.Body>
        </Modal>
        <div className="card rounded p-1 mt-2">
          <TableGridComponent {...tableProps} />
        </div>
        <Modal show={showModalDelete} onHide={handleCloseModal}>
          <Modal.Header closeButton>
            <Modal.Title>
              <FormattedMessage id="DELETE" />
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div>
              <FormattedMessage id="Are you sure to delete this File?" />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="danger" onClick={deleteEsgScoreRowWithId}>
              <FormattedMessage id="DELETE" />
            </Button>
            <Button variant="secondary" onClick={handleCloseModal}>
              <FormattedMessage id="CLOSE" />
            </Button>
          </Modal.Footer>
        </Modal>
      </>
    </>
  );
};

export default EsgScoreCalculator;
