/* eslint-disable jsx-a11y/anchor-is-valid */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import * as am5 from "@amcharts/amcharts5";
import * as am5hierarchy from "@amcharts/amcharts5/hierarchy";
import { FormikInput } from "../../components";
import { Field, Form, FormikHelpers, FormikProvider, useFormik } from "formik";
import * as Yup from "yup";
import { useIsRTL } from "../../hooks/useIsRTL";
import get from "lodash.get";
import { useGetAllNodes } from "../../api/insights/getAllNodes";
import { useCreateBasicNodes } from "../../api/insights/useCreateBasenodes";
import { generateAMChartNodes, incrementLevel } from "./data";
import { useAddNode } from "../../api/insights/addNewNode";
import toast from "react-hot-toast";
import { useEditNodePosition } from "../../api/insights/editNodePosotion";
import * as am5Exporting from "@amcharts/amcharts5/plugins/exporting";
import { insightService } from "../../api/insights";
import { useImport } from "../../api/insights/useImport";
import ReactSearchBox from "react-search-box";
import { KTIcon } from "../../../_metronic/helpers";
import { useGenerateImageData } from "../../hooks/useGenerateImageData";
import { getRandomColor } from "../../utils/color";
import { Modal, Offcanvas } from "react-bootstrap";
import { useCreateBookMark } from "../../api/insights/createBookmark";
import { FormattedMessage, useIntl } from "react-intl";
import { PageTitle } from "@/_metronic/layout/core";
import { useAuth } from "@/app/modules/auth";
import dataNew from "./data1 (1).json";

//Email--compose
const ContextMenu = ({
  top,
  left,
  items,
}: {
  top: number;
  left: number;
  items: {
    label: React.ReactNode;
    onClick: (e: unknown) => void;
    className?: string;
    props?: { [key: string]: any };
  }[];
}) => {
  return (
    <div
      id="contextMenu"
      className="row col-12 d-none position-absolute w-150px border rounded shadow p-2"
      style={{
        top: top + 10,
        left: left + 10,
        zIndex: 10000,
        background: "white",
      }}
    >
      {items.map((item, index) => {
        return (
          <React.Fragment key={index}>
            <div
              role="button"
              onClick={item.onClick}
              key={index}
              className={item.className}
              {...item.props}
            >
              {item.label}
            </div>
            <div className="separator my-1" />
          </React.Fragment>
        );
      })}
    </div>
  );
};

const InsightsPage = () => {
  const [points, setPoints] = useState({ x: 0, y: 0 });
  const [contextMenu, setContextMenu] = useState<HTMLElement | null>(null);
  const [target, setTarget] = useState<am5hierarchy.LinkedHierarchyNode>();
  const [value, setValue] = useState("");
  const [editMode, setEditMode] = useState(false);

  const _root = useRef<am5.Root | null>(null);
  const _series = useRef<am5hierarchy.ForceDirected | null>(null);
  const _exporting = useRef<am5Exporting.Exporting | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousSearchNode = useRef<am5.DataItem<any> | null>(null);
  const chartRef = useRef<HTMLDivElement | null>(null);
  const importRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>();
  const [showBookmarkModal, setShowBookmarkModal] = useState(false);
  const [bookmarkName, setBookmarkName] = useState("");
  const [depth, setDepth] = useState<number>(5);

  const isRTL = useIsRTL();
  const { mutateAsync: importFile } = useImport();
  const { currentUser } = useAuth();
  const {
    data,
    isLoading,
    refetch: getAllNodes,
  } = useGetAllNodes({ tenantId: currentUser?.tenantId });

  console.log(data, "data");

  console.log(dataNew[0].children, "dataNew");

  const chartData = useMemo(() => {
    if (!data || !Array.isArray(data) || data.length === 0) return [];
    const _data = generateAMChartNodes(data);
    return _data;
  }, [data]);

  const { mutate, isLoading: isCreatingBasicNodes } = useCreateBasicNodes();

  const { mutateAsync, isPending: isCreatingNewNode } = useAddNode();

  const { mutateAsync: createBookmark } = useCreateBookMark();

  const { mutateAsync: editNode } = useEditNodePosition();

  const getImage = useGenerateImageData();

  const hideContextMenu = useCallback(() => {
    if (!contextMenu) return;
    contextMenu.classList.add("d-none");
  }, [contextMenu]);

  const recursivelyHideParents = useCallback(() => {
    const dataItem = target?.dataItem;
    if (!dataItem) return;
    const newData = dataItem.dataContext as any;

    const newDataParent = (dataItem._settings as any).parent?.dataContext;

    newDataParent["children"] = [newData];

    _series.current?.data.clear();

    _series.current?.set("initialDepth", 2);
    _series.current?.data.setAll([
      { name: "Root", value: 0, children: [newDataParent] },
    ]);
  }, [target]);

  const items = useCallback(
    ({ onEdit }: { onEdit: () => void }) => {
      const items = [
        {
          label: <FormattedMessage id="MAKE-It-CENTER" />,
          onClick: (e) => {
            recursivelyHideParents();
          },
        },
        {
          label: <FormattedMessage id="RECOMMEND" />,
          onClick: (e) => {
            e.stopPropagation();
            e.preventDefault();
            alert("We're still implementing this feature, coming soon!!");
          },
        },
        {
          label: <FormattedMessage id="CRETE-ACTION-PLAN" />,
          onClick: (e) => {
            e.stopPropagation();
            e.preventDefault();
            alert("Clicked on action");
          },
        },
        {
          label: <FormattedMessage id="ADD-NODE" />,
          onClick: (e) => {
            e.stopPropagation();
            e.preventDefault();
            hideContextMenu();
            setEditMode(true);
          },
        },
        {
          label: <FormattedMessage id="EDIT" />,
          onClick: (e) => {
            hideContextMenu();
            onEdit?.();
          },
          props: {
            "data-bs-toggle": "offcanvas",
            href: "#addNodeDrawer",
            "aria-controls": "addNodeDrawer",
          },
        },
      ];
      return items;
    },
    [hideContextMenu, recursivelyHideParents],
  );

  const recuersivelyShowParents = useCallback(
    async (item: am5.DataItem<any>) => {
      if (!item) return;
      const parent: am5.DataItem<any> | null = item._settings.parent;
      if (!parent) return;

      const isParentDisabled = parent._settings.disabled;
      const isInvalidParent = [
        "Environment",
        "Social",
        "Governance",
        "ACME Corp",
      ].includes((parent.dataContext as any).name ?? "");
      if (!isParentDisabled || isInvalidParent) return;

      _series.current?.showDataItem(parent);
      _series.current?.set("selectedDataItem", parent);
      // _series.current?.show();
      recuersivelyShowParents(parent);
    },
    [],
  );

  const onSearch = useCallback(
    (record: { item: { key: string; value: string } }) => {
      if (!record.item) return;
      let matchedItem!: am5.DataItem<any> | undefined;
      const circles = _series.current?.circles;

      circles?.each((circle) => {
        const context = circle.dataItem?.dataContext as any;
        if (!context) return;
        if (context["name"] && context["name"].includes(value)) {
          matchedItem = circle.dataItem as any;
        }
      });

      if (!matchedItem) {
        return;
      }

      // Hide the previously opened node.
      previousSearchNode.current?.hide();

      recuersivelyShowParents(matchedItem);

      _series.current?.showDataItem(matchedItem);

      // Save the new search result
      previousSearchNode.current = matchedItem;
    },
    [recuersivelyShowParents, value],
  );

  const onExport = async () => {
    try {
      const { data } = await insightService.get("/downloadCSV", {
        responseType: "blob",
      });

      const href = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = href;

      link.setAttribute("download", "data.csv");
      document.body.appendChild(link);

      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    } catch {
      toast.error(<FormattedMessage id="Unable to export" />);
    }
  };

  const onImport = useCallback(() => {
    importRef.current?.click();
  }, []);

  const onSaveBookmark = useCallback(() => {
    const depth = 0;
    if (!depth) {
      return;
    }
    createBookmark({ name: bookmarkName, openedDepth: depth, nodeIDs: [] });
  }, [bookmarkName, createBookmark]);

  const onShare = useCallback(async () => {
    const canvas = await _exporting.current?.getCanvas({ quality: 1 });
    canvas?.toBlob(
      (blob) => {
        if (!blob) {
          return;
        }
        const _url = URL.createObjectURL(blob);
        navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        window.open(_url, "_blank");
      },
      "image/png",
      1,
    );
  }, []);

  useEffect(() => {
    if (!selectedFile) return;
    importFile(selectedFile);
  }, [importFile, selectedFile]);

  useEffect(() => {
    if (isLoading) return;
    if (!Array.isArray(data) || data.length === 0) {
      mutate().then(() => {
        getAllNodes();
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, isLoading]);

  const renderChart = useCallback(async () => {
    const root = am5.Root.new("chartdiv");
    _root.current = root;
    _exporting.current = am5Exporting.Exporting.new(root, {
      menu: am5Exporting.ExportingMenu.new(root, { items: [] }),
      dataSource: data,
    });

    root.addDisposer(
      am5.utils.addEventListener(root.dom, "contextmenu", function (ev) {
        ev.preventDefault();
      }),
    );

    const container = root.container.children.push(
      am5.Container.new(root, {
        width: am5.percent(100),
        height: am5.percent(100),
        layout: root.verticalLayout,
      }),
    );

    const series = container.children.push(
      am5hierarchy.ForceDirected.new(root, {
        downDepth: 1,
        topDepth: 1,
        initialDepth: 1,
        categoryField: "label",
        idField: "name",
        childDataField: "children",
        linkWithField: "linkWith",
        valueField: "value",
        minRadius: 10,
        maxRadius: 10,
        xField: "xcoordinate",
        yField: "ycoordinate",
        animationDuration: 0,
        linkWithStrength: 0.3,
        manyBodyStrength: -10,
        centerStrength: 0.25,
        reverseChildren: isRTL,
        singleBranchOnly: true,
        tooltip: am5.Tooltip.new(root, {
          labelText: "[bold]{category}[/bold]: [bold]{value}[/bold]",
        }),
        templateField: "settings",
      }),
    );

    series.circles.template.setAll({
      templateField: "settings",
    });

    root.events.on("frameended", () => {
      series.set("nodePadding", 25);
    });

    _series.current = series;

    series.labels.template.setAll({
      fontSize: 16,
      oversizedBehavior: "none",
      paddingLeft: 0,
      paddingRight: 0,
      direction: isRTL ? "rtl" : "ltr",
    });

    series.nodes.template.adapters.add("tooltipText", (value, target) => {
      const newText = get(target, ["dataItem", "dataContext", "label"], value);
      return `[bold]${newText}[/bold]`;
    });

    series.circles.template.set("forceHidden", true);
    series.outerCircles.template.set("forceHidden", true);

    series.circles.template.adapters.add(
      "forceHidden",
      function (forceHidden, target) {
        const item = target.dataItem as any;
        if (!item?.dataContext) {
          return;
        }
        return !!item.dataContext["icon"] ? true : false;
      },
    );

    series.nodes.template.setup = function (target) {
      target.events.onAll((event) => {
        if (
          ["positionchanged", "globalpointermove"].includes(
            event.type as string,
          )
        ) {
          return;
        }
        if (event.type === "click") {
          setDepth(event.target.depth() as number);
        }
      });

      target.events.on("dataitemchanged", async function (ev) {
        const targetDataItem = ev.target.dataItem;
        if (!targetDataItem) return;
        const context = targetDataItem.dataContext as any;
        let iconResource = await getImage(context["icon"]?.["image"]);

        if (!iconResource) return;

        const iconURL = URL.createObjectURL(iconResource);

        if (!iconURL) return;

        let icon = target.children.push(
          am5.Picture.new(root, {
            width: 70,
            height: 70,
            centerX: am5.percent(50),
            centerY: am5.percent(20),
            src: iconURL,
          }),
        );
        icon.events.on("rightclick", (event) => {
          setTarget(target);
          const { pageX, pageY } = event.originalEvent;
          if (!contextMenu) return;
          setPoints({ x: pageX, y: pageY });
          contextMenu.classList.remove("d-none");
        });
      });
    };

    series.nodes.template.events.on("dragged", (event) => {
      const divBounds = chartRef.current?.getBoundingClientRect();

      if (!divBounds) {
        toast.error(<FormattedMessage id="Cannot move the node" />);
        return;
      }

      const rectX = divBounds.width;
      const rectY = divBounds.height;

      const targetItem = event.target;
      const points = event.point;

      const context = targetItem.dataItem?.dataContext as any;

      if (
        points.x < 0 ||
        points.x > rectX ||
        points.y > rectY ||
        points.y < 0
      ) {
        event.target.remove("x");
        event.target.remove("y");
        (targetItem.dataItem?.set as any)("x", context?.xcoordinate);
        (targetItem.dataItem?.set as any)("y", context?.ycoordinate);
        return null;
      }
    });

    series.nodes.template.events.on("dragstop", async (event) => {
      const divBounds = chartRef.current?.getBoundingClientRect();

      if (!divBounds) {
        toast.error(<FormattedMessage id="Cannot move the node" />);
        return;
      }

      const targetItem = event.target;
      const points = event.point;
      const context = targetItem.dataItem?.dataContext as any;

      (targetItem.dataItem?.set as any)("x", points.x);
      // (targetItem.dataItem?.setRaw as any)("x", points.x);
      (targetItem.dataItem?.set as any)("y", points.y);
      // targetItem.dataItem?.dataContext["x"] = points.x;

      const item = { ...(context as any) } as any;
      delete item["children"];
      delete item["parentNode"];
      item["xcoordinate"] = points.x;
      item["ycoordinate"] = points.y;

      // await editNode(item);
      // await getAllNodes();
    });

    series.links.template.setAll({
      strokeWidth: 1,
      strokeOpacity: 0.5,
    });

    series.links.template.states.create("active", {
      strokeWidth: 2,
      strokeOpacity: 1,
    });

    series.nodes.template.events.on("pointerover", function (ev) {
      am5.array.each(
        (ev.target.dataItem as any)?.get("links"),
        function (link: any) {
          link.set("active", true);
        },
      );
    });

    series.nodes.template.events.on("pointerout", function (ev) {
      am5.array.each(
        (ev.target.dataItem as any)?.get("links"),
        function (link: any) {
          link.set("active", false);
        },
      );
    });

    series.labels.template.adapters.add("centerX", function (centerX, target) {
      if (!target.dataItem) return;
      var circle = (target.dataItem as any).get("circle");
      var radius = circle.get("radius") + 10;
      target.set("y", -radius - 10);
      target.set("fill", am5.color(0x000000));
      return centerX;
    });

    series.nodes.template.on("disabled", function (disabled, targetNode) {
      if (!targetNode?.dataItem) return;
      let targetLevel = (targetNode.dataItem as any).get("depth");
      if (!disabled) {
        series.nodes.each(function (node) {
          if (!node.dataItem) return;
          if (
            (node.dataItem as any).get("depth") === targetLevel &&
            node !== targetNode
          ) {
            node.set("disabled", true);
          }
        });
      }
    });

    series.nodes.template.events.on("rightclick", (event) => {
      setTarget(event.target);
      const { pageX, pageY } = event.originalEvent;
      if (!contextMenu) return;
      setPoints({ x: pageX, y: pageY });
      contextMenu.classList.remove("d-none");
    });
    series.data.setAll(chartData);
    series.set("selectedDataItem", series.dataItems[0]);
  }, [data, isRTL, chartData, getImage, contextMenu, editNode, getAllNodes]);

  useEffect(() => {
    const _contextMenu = document.getElementById("contextMenu");

    if (!_contextMenu) return;

    setContextMenu(_contextMenu);
    document.addEventListener("click", hideContextMenu);

    renderChart();

    _root.current?._logo?.dispose();

    return () => {
      document.removeEventListener("click", hideContextMenu);
      _root.current?.dispose();
    };
  }, [renderChart, hideContextMenu]);

  const onAddNode = async function <
    T extends {
      newNodeName: string;
      nodeValue: string;
      description: string;
      icon: string;
      color: string;
      visibility?: boolean;
    },
  >(values: T, formikHelpers: FormikHelpers<T>): Promise<void> {
    if (!target?.dataItem) return;
    const parentNodeContext = target.dataItem.dataContext as INode;

    if (editMode && !!parentNodeContext) {
      await editNode({
        ...(target.dataItem.dataContext ?? ({} as any)),
        name: values.newNodeName,
        value: values.nodeValue,
        visibility: values.visibility || true,
        id: parentNodeContext?.id,
        description: values.description,
        color: values.color,
      });
      await getAllNodes();
      closeButtonRef.current?.click();
      formikHelpers.resetForm();
      return;
    }

    const parentNodeLevel = get(parentNodeContext, "level", null);

    if (!parentNodeLevel) {
      toast.error(<FormattedMessage id="Error in creating new Node" />);
      return;
    }

    const childLevel = incrementLevel(parentNodeLevel);

    await mutateAsync({
      level: childLevel,
      name: values.newNodeName,
      value: values.nodeValue,
      parentNodeId: parentNodeContext?.id || null,
      label: values.newNodeName,
      description: values.description,
      icon: { image: values.icon },
      ...(values.color && { color: values.color }),
    });

    await getAllNodes();
    closeButtonRef.current?.click();
    formikHelpers.resetForm();
  };

  const resetState = useCallback(async () => {
    const loading = toast.loading(<FormattedMessage id="Resetting..." />);
    getAllNodes().then(() => {
      toast.dismiss(loading);
    });
  }, [getAllNodes]);

  const formik = useFormik({
    initialValues: {
      newNodeName: "",
      nodeValue: "",
      description: "",
      icon: "",
      color: getRandomColor(),
    },
    onSubmit: onAddNode,
    validationSchema: Yup.object({
      newNodeName: Yup.string().required("Error"),
      nodeValue: Yup.string().required("Error"),
    }),
  });
  const intl = useIntl();

  return (
    <>
      <PageTitle>{intl.formatMessage({ id: "MENU.INSIGHTS" })}</PageTitle>
      <FormikProvider value={formik}>
        <div>
          <div className="card border rounded pb-6">
            <div className="mt-6 px-8 d-flex align-items-start flex-column flex-md-row">
              <div className="position-relative">
                <ReactSearchBox
                  placeholder={intl.formatMessage({ id: "SEARCH" })}
                  leftIcon={
                    <KTIcon
                      iconName="magnifier"
                      className="fs-1 position-absolute ms-3"
                    />
                  }
                  data={
                    Array.isArray(data) && data?.length > 0
                      ? data?.map((item) => ({
                          key: item.id.toString(),
                          value: item.name,
                        }))
                      : []
                  }
                  onSelect={onSearch}
                  onChange={(value) => setValue(value)}
                  clearOnSelect
                  iconBoxSize={"48px"}
                />
              </div>
              <div className="d-flex mt-4 mt-md-0 w-100 justify-content-end">
                <div className="dropdown my-auto">
                  <button
                    className="btn btn-light btn-active-light-primary btn-sm dropdown-toggle"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    <FormattedMessage id="ACTIONS" />
                  </button>
                  <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
                    <li className="menu-item" role="button" onClick={onImport}>
                      <a className="dropdown-item px-3 menu-link">
                        <FormattedMessage id="Import" />
                      </a>
                      <input
                        type="file"
                        name="importFile"
                        ref={importRef}
                        className="d-none"
                        accept=".csv"
                        multiple={false}
                        onChange={(event) => {
                          const files = event.target.files;
                          if (files?.length === 0) {
                            toast.error(
                              <FormattedMessage id="Please select any file." />,
                            );
                            return;
                          }
                          const file = files?.item(0);
                          setSelectedFile(file);
                        }}
                      />
                    </li>
                    <li className="menu-item" role="button">
                      <a
                        className="dropdown-item px-3 menu-link"
                        onClick={onExport}
                      >
                        <FormattedMessage id="Export" />
                      </a>
                    </li>
                    <li onClick={onShare} className="menu-item" role="button">
                      <a className="dropdown-item px-3 menu-link">
                        <FormattedMessage id="SHARE" />
                      </a>
                    </li>
                    <li
                      className="menu-item"
                      role="button"
                      onClick={() => setShowBookmarkModal(true)}
                    >
                      <a className="dropdown-item px-3 menu-link">
                        <FormattedMessage id="BOOKMARK" />
                      </a>
                    </li>
                    <li
                      className="menu-item"
                      role="button"
                      onClick={resetState}
                    >
                      <a className="dropdown-item px-3 menu-link">
                        <FormattedMessage id="RESET-GRAPH" />
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
          <div className="d-flex align-items-center justify-content-center mt-10">
            {isLoading && (
              <p>
                <FormattedMessage id="Loading..." />
              </p>
            )}
            {!isLoading && !Array.isArray(data) && (
              <p>
                {" "}
                <FormattedMessage id="No-data-available" />
              </p>
            )}
            {isCreatingBasicNodes && (
              <p>
                <FormattedMessage id="Doing magic..." />
              </p>
            )}
          </div>
          {!isLoading && data && data?.length > 0 && (
            <div
              id="chartdiv"
              style={{
                width: "100%",
                height: "calc(100vh - 150px)",
                paddingTop: 50,
                paddingBottom: 50,
                overflow: "scroll",
              }}
              ref={chartRef}
            >
              <ContextMenu
                top={points.y}
                left={points.x}
                items={items({
                  onEdit: () => {
                    const context = target?.dataItem?.dataContext as any;
                    if (!context) return;
                    formik.setFieldValue("newNodeName", context.name);
                    formik.setFieldValue("nodeValue", context.value);
                    formik.setFieldValue("color", context.color);
                    formik.setFieldValue("description", context.description);
                    setEditMode(true);
                  },
                })}
              />
            </div>
          )}
        </div>
        <Modal
          show={showBookmarkModal}
          onHide={() => setShowBookmarkModal(false)}
        >
          <Modal.Header closeButton>
            <Modal.Title>
              {" "}
              <FormattedMessage id="RESET-GRAPH" />
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <h3>
              <FormattedMessage id="Give a name please" />
            </h3>
            <div className="d-flex flex-column">
              <label>
                <FormattedMessage id="Enter Bookmark name" />
              </label>
              <input
                value={bookmarkName}
                className="form-control"
                onChange={(e) => setBookmarkName(e.target.value)}
              />
            </div>
          </Modal.Body>
          <Modal.Footer>
            <button
              className="btn btn-secondary"
              onClick={() => setShowBookmarkModal(false)}
            >
              <FormattedMessage id="CLOSE" />
            </button>
            <button className="btn btn-primary" onClick={onSaveBookmark}>
              <FormattedMessage id="SAVE" />
            </button>
          </Modal.Footer>
        </Modal>
        <Offcanvas
          onHide={() => {
            setEditMode(false);
            formik.resetForm();
          }}
          show={editMode}
          placement="end"
        >
          <Offcanvas.Header closeButton>
            <Offcanvas.Title>
              {editMode && !!formik.values?.newNodeName
                ? "Edit Node"
                : "Create a New Node"}
            </Offcanvas.Title>
          </Offcanvas.Header>
          <Offcanvas.Body>
            <div>
              {" "}
              <FormattedMessage id="Add required values to add the new Node" />
            </div>
            {!!target?.dataItem && (
              <div>
                <p className="fs-4 mt-4">
                  <FormattedMessage id="You're adding a new node with parent as" />{" "}
                  <kbd>
                    {(target?.dataItem?.dataContext as any)?.name ?? ""}
                  </kbd>
                </p>
              </div>
            )}
            <div className="mt-4">
              <Form noValidate>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="newNodeName"
                    placeHolder="Environment"
                    label="New node name"
                    type="text"
                    required
                  />
                </div>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="nodeValue"
                    placeHolder="10"
                    label="Enter Node value"
                    type="number"
                    required
                  />
                </div>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="description"
                    placeHolder="some description.."
                    label="Enter Description"
                    type="text"
                    required
                  />
                </div>
                {
                  <div className="mt-4 col-10">
                    <input
                      name="icon"
                      placeholder="some description.."
                      type="file"
                      className="form-control form-control-solid"
                      required
                      onChange={async (e) => {
                        const icon = e.target.files?.item(0);
                        if (!icon) return;
                        formik.setFieldValue("icon", icon);
                      }}
                    />
                  </div>
                }
                {editMode && (
                  <div className="mt-4 col-10">
                    <label className="form-label">
                      <FormattedMessage id="Visibility" />
                      <span className="ms-1 text-danger">*</span>
                    </label>
                    <div className="form-check form-check-custom form-check-solid">
                      <Field
                        className="form-check-input"
                        type="checkbox"
                        value="visible"
                        name="visibility"
                      />
                    </div>
                  </div>
                )}
                <div className="mt-4 col-10">
                  <FormikInput
                    name="color"
                    label="Choose Color"
                    type="color"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isCreatingNewNode}
                  className="btn btn-secondary"
                >
                  {editMode && "Save"}
                  {!editMode && isCreatingNewNode && "Saving..."}
                </button>
              </Form>
            </div>
          </Offcanvas.Body>
        </Offcanvas>
      </FormikProvider>
    </>
  );
};

export default InsightsPage;
