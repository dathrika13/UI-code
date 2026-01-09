import React, { useCallback, useEffect, useRef, useState } from "react";
import { Offcanvas } from "react-bootstrap";
import * as am5 from "@amcharts/amcharts5";
import * as am5hierarchy from "@amcharts/amcharts5/hierarchy";
import { FormikInput, Search } from "../../components";
import { FaPaperclip } from "react-icons/fa";
import {
  ErrorMessage,
  Field,
  Form as FormikForm,
  Formik,
  FormikHelpers,
} from "formik";
import * as Yup from "yup";
import { useIsRTL } from "../../hooks/useIsRTL";
import get from "lodash.get";
import toast from "react-hot-toast";
import { initialX, initialY } from "./data";
// import KpiList from "./kpiList";
import { Value } from "sass";

import reports from "/Juniper_2023.pdf";
// import { handleDownload } from "../reports/ReportList";
import { relative } from "path";
import { Button, Form } from "react-bootstrap";
import { title } from "process";
import { FaSolarPanel } from "react-icons/fa";
import { HiOutlineLightBulb } from "react-icons/hi2";
import { TbBulb } from "react-icons/tb";
import { useIntl } from "react-intl";
import { useSearchParams } from "react-router-dom";

interface MenuItem {
  label: string;
  onClick?: (e: unknown) => void;
  className?: string;
  style?: React.CSSProperties;
  props?: Record<string, any>;
  children?: MenuItem[];
}

interface ContextMenuProps {
  top: number;
  left: number;
  items: MenuItem[];
}

// const ContextMenu = ({
//   top,
//   left,
//   items,
// }: {
//   top: number;
//   left: number;
//   items: {
//     label: string;
//     onClick: (e: unknown) => void;
//     className?: string;
//     style?: {};
//     props?: { [key: string]: any };
//     children?: {
//       label: string;
//       onClick: (e: unknown) => void;
//       className?: string;
//       props?: { [key: string]: any };
//       children?: [];
//       style?: {};
//     }[];
//   }[];
// })

const ContextMenu: React.FC<ContextMenuProps> = ({ top, left, items }) => {
  return (
    <div
      id="contextMenu"
      className="col-auto d-none position-absolute border rounded shadow p-2 "
      style={{
        top: top + 40,
        left: left + 50,
        zIndex: 1000,
        background: "white",
        position: "relative",
      }}
    >
      {items.map((item, index) => {
        return (
          <React.Fragment key={index}>
            <div
              role="button"
              onClick={item?.onClick}
              key={index}
              className={`position-relative ${item?.className || ""} p-1`}
              {...item.props}
              style={{ ...item.style }}
              onMouseEnter={(e) => {
                const submenu = e.currentTarget.querySelector(
                  ".submenu",
                ) as HTMLElement;
                if (submenu) {
                  submenu.style.visibility = "visible";
                  submenu.style.opacity = "1";
                }
              }}
              onMouseLeave={(e) => {
                const submenu = e.currentTarget.querySelector(
                  ".submenu",
                ) as HTMLElement;
                if (submenu) {
                  submenu.style.visibility = "hidden";
                  submenu.style.opacity = "0";
                }
              }}
            >
              {item?.label}

              {/* Dropdown Menu */}
              {item?.children && (
                <div
                  className="submenu position-absolute bg-white border rounded shadow p-2"
                  style={{
                    top: 0, // Places it right below the parent
                    left: 195,
                    minWidth: "150px",
                    visibility: "hidden",
                    opacity: 0,
                    transition:
                      "opacity 0.3s ease-in-out, visibility 0.3s ease-in-out",
                    zIndex: 10,
                  }}
                >
                  {item.children.map((el) => (
                    <div
                      key={el.label}
                      role="button"
                      onClick={el?.onClick}
                      className={`p-2 ${el?.className} d-block`}
                      {...el.props}
                      style={{ cursor: "pointer" }}
                    >
                      {el?.label}
                      <div className="border-bottom my-1" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="separator my-1" />
          </React.Fragment>
        );
      })}
    </div>
  );
};

const InsightsPage = () => {
  const intl = useIntl();

  const chartRef = useRef<HTMLDivElement | null>(null);
  const [showNewsFeed, setShowNewsFeed] = useState(false);
  const [points, setPoints] = useState({ x: 0, y: 0 });
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<any[]>([]);

  const _root = useRef<am5.Root | null>(null);
  const _series = useRef<am5hierarchy.ForceDirected | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<string>("");

  const [contextMenu, setContextMenu] = useState<HTMLElement | null>(null);
  const [target, setTarget] = useState<am5hierarchy.LinkedHierarchyNode>();

  const [value, setValue] = useState("");

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const isRTL = useIsRTL();

  const initialData = useRef<any>(null);
  const [isNewProject, setIsNewProject] = useState(false);
  const previousSearchNode = useRef<am5.DataItem<any> | null>(null);

  useEffect(() => {
    import("./data").then(({ data }) => {
      setData(data);
      initialData.current = data;
    });

    // if (jsonData !== null) {
    //   const data = [
    //     {
    //       name: "Root",
    //       value: 0,
    //       x: initialX,
    //       y: initialY,
    //       children: [jsonData],
    //     },
    //   ];
    //   setData(data);
    //   initialData.current = data;
    // } else {
    //   // toast.error("Please select File");
    // }
  }, []);

  const hideContextMenu = useCallback(() => {
    if (!contextMenu) return;
    contextMenu.classList.add("d-none");
  }, [contextMenu]);

  const recursivelyHideParents = useCallback(() => {
    const dataItem = target?.dataItem;
    if (!dataItem) return;
    const newData = dataItem.dataContext as any;

    // if (typeof newData === "object") {
    //   newData["x"] = initialX;
    //   newData["y"] = initialY;
    // }

    _series.current?.data.clear();

    _series.current?.set("initialDepth", 1);
    _series.current?.data.setAll([
      { name: "", value: "", children: [newData] },
    ]);
  }, [target]);

  const assignAgent = () => {
    toast.success(intl.formatMessage({ id: "AI Agent has been activated." }));
  };
  useEffect(() => {
    if (searchParams.get("dashboard")) {
      setIsNewProject(true);

      setTimeout(() => {
        const offcanvasElement = document.getElementById("addProject");
        if (offcanvasElement) {
          const bootstrap = (window as any).bootstrap;

          if (bootstrap && bootstrap.Offcanvas) {
            // Use proper Bootstrap API
            let offcanvasInstance =
              bootstrap.Offcanvas.getInstance(offcanvasElement);
            if (!offcanvasInstance) {
              offcanvasInstance = new bootstrap.Offcanvas(offcanvasElement, {
                backdrop: true, // Enable clicking outside to close
                keyboard: true, // Enable ESC key to close
                scroll: false,
              });
            }
            offcanvasInstance.show();
          } else {
            // Enhanced fallback with proper event handlers
            offcanvasElement.classList.add("show");
            offcanvasElement.style.visibility = "visible";
            offcanvasElement.style.transform = "none";

            // Add backdrop with click handler
            let backdrop = document.querySelector(".offcanvas-backdrop");
            if (!backdrop) {
              backdrop = document.createElement("div");
              backdrop.className = "offcanvas-backdrop fade show";
              document.body.appendChild(backdrop);

              // Add click handler to close on backdrop click
              backdrop.addEventListener("click", () => {
                closeOffcanvasManually();
              });
            }

            // Add body class
            document.body.classList.add("offcanvas-open");

            // Add ESC key handler
            const handleEscKey = (e: KeyboardEvent) => {
              if (e.key === "Escape") {
                closeOffcanvasManually();
                document.removeEventListener("keydown", handleEscKey);
              }
            };
            document.addEventListener("keydown", handleEscKey);
          }
        }
      }, 100);
    }
  }, [searchParams]);
  const items = useCallback(() => {
    const items = [
      {
        label: intl.formatMessage({ id: "Create New Project" }),
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          hideContextMenu();
          setIsNewProject(true);
        },
        props: {
          "data-bs-toggle": "offcanvas",
          href: "#addProject",
          "aria-controls": "addProject",
        },
      },
      {
        label: intl.formatMessage({ id: "Add notes" }),

        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          alert("Clicked on Generate a Add notes");
        },
      },
      {
        label: intl.formatMessage({ id: "Assign an AI Agent" }),
        onClick: (e) => {
          assignAgent();
        },
      },
      {
        label: intl.formatMessage({ id: "Recommendations" }),
        props: {
          "data-bs-toggle": "offcanvas",
          href: "#addNodeDrawerRecommend",
          "aria-controls": "addNodeDrawerRecommend",
          // onClick: (e) => {
          //   e.stopPropagation();
          //   e.preventDefault();
          //   alert("Clicked on Recommend");
        },
      },
      // {
      //   label: "Generate Report",
      //   onClick: (e) => {
      //     e.stopPropagation();
      //     e.preventDefault();
      //     // handleDownload(reports, "Juniper_2023.pdf");
      //   },
      //   children: [
      //         {
      //           label: "SB 261",
      //           onClick: (e) => {
      //             e.stopPropagation();
      //             e.preventDefault();
      //             handleDownload(reports, "SB_261.pdf");
      //             // hideContextMenu();
      //             setIsNewProject(true);
      //           },
      //           props: {
      //             "data-bs-toggle": "offcanvas",
      //             // href: "#addProject",
      //             "aria-controls": "addProject",
      //           },
      //         },
      //         {
      //           label: "CSRD",
      //           onClick: (e) => {
      //             e.stopPropagation();
      //             e.preventDefault();
      //             handleDownload(reports, "CSRD.pdf");
      //             // alert("Clicked on Generate a Notify");
      //           },
      //           props: {
      //             // "data-bs-toggle": "offcanvas",
      //             // href: "#addNotification",
      //             // "aria-controls": "addNotification",
      //           },
      //         },
      //         {
      //           label: "Summary Report",
      //           onClick: (e) => {
      //             e.stopPropagation();
      //             e.preventDefault();
      //             handleDownload(reports, "Summary Report.pdf");
      //             // alert("Clicked on Generate a Add notes");
      //           },
      //         },
      //       ],
      // },
      {
        label: intl.formatMessage({ id: "EXPORT" }),
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          // alert("Clicked on Export");
        },
      },
      {
        label: intl.formatMessage({ id: "EDIT" }),
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          // alert("Clicked on Edit");
        },
      },
      {
        label: intl.formatMessage({ id: "Center" }),
        onClick: (e) => {
          recursivelyHideParents();
        },
      },
      {
        label: intl.formatMessage({ id: "Add New Node" }),
        onClick: (e) => {
          e.stopPropagation();
          e.preventDefault();
          hideContextMenu();
        },
        props: {
          "data-bs-toggle": "offcanvas",
          href: "#addNodeDrawer",
          "aria-controls": "addNodeDrawer",
        },
      },

      // {
      //   label: "Details",
      //   // onClick: (e) => {
      //   //   e.stopPropagation();
      //   //   e.preventDefault();
      //   //   hideContextMenu();
      //   // },
      //   props: {
      //     "data-bs-toggle": "offcanvas",
      //     href: "#addNodeDrawerProperties",
      //     "aria-controls": "addNodeDrawerProperties",
      //   },
      // },

      // {
      //   label: "Uncenter",
      //   onClick: (e) => {
      //     // recursivelyUnHideParents();
      //   },
      // },
      // {
      //   label: "Take Action",
      //   onClick: (e) => {
      //     // recursivelyHideParents();
      //   },
      //   // style: { position: "relative" },
      //   children: [
      //     {
      //       label: "+ New Project",
      //       onClick: (e) => {
      //         e.stopPropagation();
      //         e.preventDefault();
      //         // hideContextMenu();
      //         setIsNewProject(true);
      //       },
      //       props: {
      //         "data-bs-toggle": "offcanvas",
      //         href: "#addProject",
      //         "aria-controls": "addProject",
      //       },
      //     },
      //     {
      //       label: "Notify",
      //       onClick: (e) => {
      //         e.stopPropagation();
      //         e.preventDefault();
      //         // alert("Clicked on Generate a Notify");
      //       },
      //       props: {
      //         "data-bs-toggle": "offcanvas",
      //         href: "#addNotification",
      //         "aria-controls": "addNotification",
      //       },
      //     },
      //     {
      //       label: "Add notes",
      //       onClick: (e) => {
      //         e.stopPropagation();
      //         e.preventDefault();
      //         alert("Clicked on Generate a Add notes");
      //       },
      //     },
      //   ],
      // },
      // {
      //   label: "Create Action Plan",
      //   onClick: (e) => {
      //     e.stopPropagation();
      //     e.preventDefault();
      //     alert("Clicked on action");
      //   },
      // },
      // {
      //   label: "Weblink",
      //   onClick: (e) => {
      //     e.stopPropagation();
      //     e.preventDefault();
      //     alert("Clicked on Link");
      //   },
      // },

      // {
      //   label: "Edit",
      //   onClick: (e) => {
      //     e.stopPropagation();
      //     e.preventDefault();
      //     alert("Clicked on edit");
      //   },
      // },
      // {
      //   label: "Export",
      //   onClick: (e) => {
      //     e.stopPropagation();
      //     e.preventDefault();
      //     alert("Clicked on export");
      //   },
      // },
    ];
    return items;
  }, [hideContextMenu, recursivelyHideParents]);

  // const renderChart = useCallback(async () => {
  //   const root = am5.Root.new("chartdiv");

  //   _root.current = root;

  //   root.addDisposer(
  //     am5.utils.addEventListener(root.dom, "contextmenu", function (ev) {
  //       ev.preventDefault();
  //     })
  //   );

  //   const container = root.container.children.push(
  //     am5.Container.new(root, {
  //       width: am5.percent(100),
  //       height: am5.percent(100),
  //       layout: root.verticalLayout,
  //     })
  //   );

  //   const series = container.children.push(
  //     am5hierarchy.ForceDirected.new(root, {
  //       downDepth: 1,
  //       topDepth: 1,
  //       initialDepth: 1,
  //       categoryField: "name",
  //       idField: "name",
  //       childDataField: "children",
  //       linkWithField: "linkWith",
  //       valueField: "value",
  //       minRadius: 10,
  //       maxRadius: 50, // Adjust max size dynamically
  //       xField: "x",
  //       yField: "y",
  //       animationDuration: 10,
  //       linkWithStrength: 0.3,
  //       manyBodyStrength: -10,
  //       centerStrength: 0.25,
  //       reverseChildren: isRTL,
  //       singleBranchOnly: true,
  //     })
  //   );

  //   root.events.on("frameended", () => {
  //     series.set("nodePadding", 25);
  //   });

  //   _series.current = series;

  //   // Center label inside node
  //   series.labels.template.setAll({
  //     fontSize: 11,
  //     oversizedBehavior: "none",
  //     paddingLeft: 5,
  //     paddingRight: 5,
  //     fontWeight: "600",
  //     textAlign: "center",
  //     direction: isRTL ? "rtl" : "ltr",
  //     centerX: am5.percent(50),
  //     centerY: am5.percent(50),
  //   });

  //   series.labels.template.adapters.add("text", function (text, target) {
  //     if (target.dataItem) {
  //       return `${target?.dataItem?.dataContext?.name}\n${
  //         target?.dataItem?.dataContext?.value === undefined
  //           ? ""
  //           : target?.dataItem?.dataContext?.value
  //       }`;
  //     }
  //     return text;
  //   });

  //   // Set node size dynamically
  //   series.circles.template.setAll({
  //     templateField: "nodeSettings",
  //   });

  //   series.nodes.template.events.on("dragged", (event) => {
  //     const divBounds = chartRef.current?.getBoundingClientRect();

  //     const rectX = divBounds?.width;
  //     const rectY = divBounds?.height;

  //     const targetItem = event.target;
  //     const points = event.point;

  //     const context = targetItem.dataItem?.dataContext as any;

  //     if (
  //       points.x < 0 ||
  //       points.x > rectX ||
  //       points.y > rectY ||
  //       points.y < 0
  //     ) {
  //       event.target.remove("x");
  //       event.target.remove("y");
  //       (targetItem.dataItem?.set as any)("x", context?.xcoordinate);
  //       (targetItem.dataItem?.set as any)("y", context?.ycoordinate);
  //       return null;
  //     }
  //   });

  //   series.nodes.template.events.on("dragstop", async (event) => {
  //     const divBounds = chartRef.current?.getBoundingClientRect();

  //     const targetItem = event.target;
  //     const points = event.point;
  //     const context = targetItem.dataItem?.dataContext as any;

  //     console.log((targetItem.dataItem?.set as any)("x", points.x));
  //     // (targetItem.dataItem?.setRaw as any)("x", points.x);
  //     console.log((targetItem.dataItem?.set as any)("y", points.y));
  //     // targetItem.dataItem?.dataContext["x"] = points.x;

  //     const item = { ...(context as any) } as any;
  //     delete item["children"];
  //     delete item["parentNode"];
  //     item["xcoordinate"] = points.x;
  //     item["ycoordinate"] = points.y;

  //     // await editNode(item);
  //     // await getAllNodes();
  //   });

  //   series.circles.template.adapters.add("radius", (radius, target) => {
  //     const dataItem = target.dataItem;
  //     if (dataItem) {
  //       return dataItem?.dataContext?.nodeSize || 10; // Default size if no size provided
  //     }
  //     // return 50;
  //   });

  //   series.labels.template.adapters.add("centerX", function (centerX, target) {
  //     if (!target.dataItem) return;
  //     target.set("y", 0);
  //     return centerX;
  //   });

  //   // Right-click context menu event
  //   series.nodes.template.events.on("rightclick", (event) => {
  //     setTarget(event.target);
  //     const { pageX, pageY } = event.originalEvent;
  //     if (!contextMenu) return;
  //     setPoints({ x: pageX, y: pageY });
  //     contextMenu.classList.remove("d-none");
  //   });

  //   // Set Data
  //   series.data.setAll(data);
  //   series.set("selectedDataItem", series.dataItems[0]);
  // }, [contextMenu, data, isRTL]);

  const renderChart = useCallback(async () => {
    // Create the root element
    const root = am5.Root.new("chartdiv");
    _root.current = root;

    // Prevent the default context menu behavior
    root.addDisposer(
      am5.utils.addEventListener(root.dom, "contextmenu", function (ev) {
        ev.preventDefault();
      }),
    );

    // Create a container
    const container = root.container.children.push(
      am5.Container.new(root, {
        width: am5.percent(100),
        height: am5.percent(100),
        layout: root.verticalLayout,
      }),
    );

    // Create the ForceDirected series
    const series = container.children.push(
      am5hierarchy.ForceDirected.new(root, {
        downDepth: 1,
        topDepth: 1,
        initialDepth: 1,
        categoryField: "name",
        idField: "name",
        childDataField: "children",
        linkWithField: "linkWith",
        valueField: "value",
        minRadius: 10,
        maxRadius: 50, // Adjust max size dynamically
        xField: "x",
        yField: "y",
        animationDuration: 1000,
        linkWithStrength: 0.3,
        manyBodyStrength: -10,
        centerStrength: 0.25,
        reverseChildren: isRTL,
        singleBranchOnly: true,
      }),
    );

    // Update node padding on each frame (if needed)
    root.events.on("frameended", () => {
      series.set("nodePadding", 15);
    });

    _series.current = series;

    // Configure labels inside each node
    series.labels.template.setAll({
      fontSize: 11,
      oversizedBehavior: "none",
      fill: am5.color("#000000"),
      paddingLeft: 5,
      paddingRight: 5,
      fontWeight: "600",
      textAlign: "center",
      direction: isRTL ? "rtl" : "ltr",
      centerX: am5.percent(50),
      centerY: am5.percent(50),
      // fill: am5.color("#00FF00"),
    });

    series.nodes.template.set("tooltipText", "{name}");

    // Custom logic to show tooltip only for leaf nodes and include more details
    series.nodes.template.adapters.add("tooltipText", (text, target: any) => {
      const dataItem = target.dataItem;
      if (
        dataItem &&
        (!dataItem.dataContext.children ||
          dataItem.dataContext.children.length === 0)
      ) {
        const { company1, company2, company3, company4, company5, company6 } =
          dataItem.dataContext;

        // Filter out undefined values and join with a newline
        return [company1, company2, company3, company4, company5, company6]
          .filter((item) => item !== undefined && item !== "")
          .join("\n");
      }

      return `${dataItem.dataContext.name} ${
        dataItem.dataContext.value !== undefined
          ? `: ${dataItem.dataContext.value}`
          : ""
      }`; // Hide tooltip for non-leaf nodes
    });

    //     series.nodes.template.adapters.add("tooltipText", (text, target: any) => {
    //       const dataItem = target.dataItem;
    //       if (
    //         dataItem &&
    //         (!dataItem.dataContext.children ||
    //           dataItem.dataContext.children.length === 0)
    //       ) {
    //         return `${dataItem.dataContext.company1===undefined?"":dataItem.dataContext.company1}
    // ${dataItem.dataContext.company2===undefined?"":dataItem.dataContext.company2}
    // ${dataItem.dataContext.company3===undefined?"":dataItem.dataContext.company3}
    // ${dataItem.dataContext.company4===undefined?"":dataItem.dataContext.company4}
    // ${dataItem.dataContext.company5===undefined?"":dataItem.dataContext.company5}
    // ${dataItem.dataContext.company6===undefined?"":dataItem.dataContext.company6}
    // ${dataItem.dataContext.company7===undefined?"":dataItem.dataContext.company7}
    // ${dataItem.dataContext.company8===undefined?"":dataItem.dataContext.company8}
    // ${dataItem.dataContext.company9===undefined?"":dataItem.dataContext.company9}
    // ${dataItem.dataContext.company10===undefined?"":dataItem.dataContext.company10}`;
    //       }
    //       return `${dataItem.dataContext.name} ${
    //         dataItem.dataContext.value === undefined
    //           ? ""
    //           : `: ${dataItem.dataContext.value}`
    //       }`; // Hide tooltip for non-leaf nodes
    //     });
    // Styling the tooltip to appear beside the node
    series.nodes.template.set("tooltipPosition", "pointer"); // Positions tooltip near the curso

    // Customizing the tooltip appearance (Optional)
    series.set(
      "tooltip",
      am5.Tooltip.new(root, {
        getFillFromSprite: false, // Prevents default styling
        pointerOrientation: "horizontal", // Ensures tooltip appears beside the node
        background: am5.RoundedRectangle.new(root, {
          fill: am5.color("#333"), // Dark background
          cornerRadiusTL: 8,
          cornerRadiusTR: 8,
          cornerRadiusBL: 8,
          cornerRadiusBR: 8,
        }),
        // label: am5.Label.new(root, {
        //   fill: am5.color("#fff"), // White text color
        //   fontSize: 12,
        //   fontWeight: "bold",
        //   paddingLeft: 8,
        //   paddingRight: 8,
        //   paddingTop: 5,
        //   paddingBottom: 5,
        // }),
      }),
    );

    series.labels.template.adapters.add("text", function (text, target: any) {
      if (target.dataItem) {
        return `${target?.dataItem?.dataContext?.name}\n${
          target?.dataItem?.dataContext?.value === undefined
            ? ""
            : target?.dataItem?.dataContext?.value
        }`;
      }
      return text;
    });

    // Set node size dynamically
    series.circles.template.setAll({
      templateField: "nodeSettings",
    });

    // Handle dragging to prevent nodes from leaving the chart area
    series.nodes.template.events.on("dragged", (event) => {
      const divBounds = chartRef.current?.getBoundingClientRect();
      const rectX = divBounds?.width;
      const rectY = divBounds?.height;
      const targetItem = event.target;
      const points = event.point;
      const context = targetItem.dataItem?.dataContext as any;

      if (
        points.x < 0 ||
        points.x > (rectX || 0) ||
        points.y > (rectY || 0) ||
        points.y < 0
      ) {
        event.target.remove("x");
        event.target.remove("y");
        (targetItem.dataItem?.set as any)("x", context?.xcoordinate);
        (targetItem.dataItem?.set as any)("y", context?.ycoordinate);
        return null;
      }
    });

    // Update node positions when dragging stops
    series.nodes.template.events.on("dragstop", async (event) => {
      const targetItem = event.target;
      const points = event.point;
      const context = targetItem.dataItem?.dataContext as any;

      console.log((targetItem.dataItem?.set as any)("x", points.x));
      console.log((targetItem.dataItem?.set as any)("y", points.y));

      const item = { ...(context as any) } as any;
      delete item["children"];
      delete item["parentNode"];
      item["xcoordinate"] = points.x;
      item["ycoordinate"] = points.y;

      // Uncomment to update the node in your backend, if needed
      // await editNode(item);
      // await getAllNodes();
    });
    // series.nodes.template.events.on("click", (event) => {
    //   const dataContext = event.target.dataItem?.dataContext as { name?: string };
    //   if (dataContext && dataContext.name === "News Feed") {
    //     setShowNewsFeed(true);
    //   }
    // });
    // Dynamically adjust the radius (size) of each node if provided
    series.circles.template.adapters.add("radius", (radius, target: any) => {
      const dataItem = target.dataItem;
      if (dataItem) {
        return dataItem?.dataContext?.nodeSize || 10; // Default size if no size provided
      }
    });

    // Ensure labels are centered properly
    series.labels.template.adapters.add("centerX", function (centerX, target) {
      if (!target.dataItem) return;
      target.set("y", 0);
      return centerX;
    });

    // Right-click context menu event
    series.nodes.template.events.on("rightclick", (event) => {
      setTarget(event.target);
      const { pageX, pageY } = event.originalEvent;
      if (!contextMenu) return;
      setPoints({ x: event.point.x, y: event.point.y });
      contextMenu.classList.remove("d-none");
    });

    // // ─── ANIMATION SETUP ────────────────────────────────
    // // Initially, hide all nodes and shrink them (to create a "pop-in" effect)
    // series.nodes.template.setAll({
    //   opacity: 0,
    //   scale: 0.5,
    // });

    // // // Once the data is validated (i.e. fully loaded and processed), animate nodes one by one
    // series.events.once("datavalidated", () => {
    //   let delay = 0;
    //   series.nodes.each((node) => {
    //     setTimeout(() => {
    //       // Animate opacity (fade in)
    //       node.animate({
    //         key: "opacity",
    //         to: 1,
    //         duration: 80,
    //         easing: am5.ease.out(am5.ease.cubic),
    //       });
    //       // Animate scale (pop in from smaller size)
    //       node.animate({
    //         key: "scale",
    //         to: 1,
    //         duration: 80,
    //         easing: am5.ease.out(am5.ease.elastic),
    //       });
    //     }, delay);
    //     delay += 30; // Increase the delay for each subsequent node
    //   });
    // });
    // // // ───────────────────────────────────────────────────

    // Set the data for the series
    series.data.setAll(data);
    series.set("selectedDataItem", series.dataItems[0]);
  }, [contextMenu, data, isRTL]);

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

  const recuersivelyShowParents = useCallback(
    async (item: am5.DataItem<any>) => {
      if (!item) return;
      const parent: am5.DataItem<any> | null = item._settings.parent;
      if (!parent) return;

      const isParentDisabled = parent._settings.disabled;
      const isInvalidParent = [
        "Environmental",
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

  const resetState = useCallback(() => {
    _series.current?.dispose();
    _root.current?.dispose();
    renderChart();
  }, [renderChart]);

  const onSearch = () => {
    if (!value) return;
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
  };

  const onAddNode = function (
    values: { newNodeName: string; nodeValue: string },
    formikHelpers: FormikHelpers<{
      newNodeName: string;
      nodeValue: string;
    }>,
  ): void | Promise<any> {
    if (!target?.dataItem) return;
    _series.current?.addChildData(target?.dataItem as any, [
      { name: values.newNodeName, value: values.nodeValue },
    ]);

    formikHelpers.resetForm();
    closeButtonRef.current?.click();
  };

  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedFilter(event.target.value);
  };
  //Adding new project

  const validationSchema = Yup.object({
    // projectName: Yup.string().required("Project Name is required"),
    // description: Yup.string().required("Description is required"),
    // // budget: Yup.number()
    // //   .required("Budget is required")
    // //   .positive("Budget must be positive"),
    // owner: Yup.string().required("Owner is required"),
  });
  const initialValues = {
    projectName: searchParams.get("dashboard")
      ? searchParams.get("dashboard")
      : "",
    // description: "Reducing Scope 1 emissions",
    // budget: "",
    owner: "John Smith",
  };
  // Helper function to manually close offcanvas
  const closeOffcanvasManually = () => {
    const offcanvasElement = document.getElementById("addProject");
    const backdrop = document.querySelector(".offcanvas-backdrop");

    if (offcanvasElement) {
      offcanvasElement.classList.remove("show");
      offcanvasElement.style.visibility = "hidden";
      offcanvasElement.style.transform = "";
    }

    if (backdrop && backdrop.parentNode) {
      backdrop.parentNode.removeChild(backdrop);
    }

    document.body.classList.remove("offcanvas-open");
  };
  const handleSubmitProject = (values, formikHelpers) => {
    console.log("Form Submitted", values);
    localStorage.setItem("projectInfo", JSON.stringify(values));

    // Close the offcanvas properly
    const offcanvasElement = document.getElementById("addProject");
    if (offcanvasElement) {
      const bootstrap = (window as any).bootstrap;

      if (bootstrap && bootstrap.Offcanvas) {
        // Use Bootstrap API to close
        const offcanvasInstance =
          bootstrap.Offcanvas.getInstance(offcanvasElement);
        if (offcanvasInstance) {
          offcanvasInstance.hide();
        }
      } else {
        // Manual close
        closeOffcanvasManually();
      }
    }

    // Clear the dashboard parameter from URL
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.delete("dashboard");
    setSearchParams(newSearchParams);

    // Reset form and show success message
    formikHelpers.resetForm();
    toast.success(
      intl.formatMessage({ id: "Project Tracker added successfully" }),
    );
  };
  //handle notification
  const initialValuesNotification = {
    notifytitle: "",
    description: "",
  };
  const notifyValidationSchema = Yup.object({
    notifytitle: Yup.string().required("Notification title is required"),
  });
  const handleSubmitNotification = (values) => {
    console.log("Form Submitted", values);
    const notify = localStorage.getItem("notification");
    if (notify) {
      const data = JSON.parse(notify);
      data.push(values);
      localStorage.setItem("notification", JSON.stringify(data));
    } else {
      localStorage.setItem("notification", JSON.stringify([values]));
    }
  };

  return (
    <div>
      {/* <KpiList /> */}
      <div className="card border mt-0 rounded h-150px h-md-100px">
        <div className="mt-6 px-8 d-flex flex-column flex-md-row">
          <Search
            placeholder={intl.formatMessage({ id: "Search" })}
            value={value}
            onUpdate={(value) => setValue(value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                onSearch();
              }
            }}
          />
          <div className="d-flex gap-4">
            {/* <div className="d-flex gap-4 justify-content-center ">
              <select
                className="form-label fw-bold fs-6 border-1 bg-light-secondary rounded text-muted border-0 py-0 mt-1 px-3 "
                id="filter"
                value={selectedFilter}
                onChange={handleChange}
              >
                <option value="">Select Filter</option>
                <option value="1">Filter 1</option>
                <option value="2">Filter 2</option>
                <option value="3">Filter 3</option>
              </select>
            </div> */}

            <div className="d-flex mt-4 mt-md-0 w-100 justify-content-end">
              <div className="dropdown my-auto">
                <button
                  className="btn btn-light btn-active-primary btn-sm dropdown-toggle p-3 py-3 fs-6 fw-bold"
                  type="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  {intl.formatMessage({ id: "Actions" })}
                </button>
                <ul className="dropdown-menu menu menu-sub menu-sub-dropdown dropdown-menu-end">
                  <li className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "IMPORT" })}
                    </a>
                  </li>
                  <li className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "EXPORT" })}
                    </a>
                  </li>
                  <li className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "SHARE" })}
                    </a>
                  </li>
                  <li className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "BOOKMARK" })}
                    </a>
                  </li>
                  <li onClick={resetState} className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "RESET-GRAPH" })}
                    </a>
                  </li>
                  <li className="menu-item" role="button">
                    <a className="dropdown-item px-3 menu-link">
                      {intl.formatMessage({ id: "Previous Version" })}
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        id="chartdiv"
        style={{
          width: "100%",
          height: "calc(100vh - 50px)",
          paddingTop: 50,
          paddingBottom: 50,
          overflow: "auto",
          position: "relative",
        }}
        ref={chartRef}
      >
        <ContextMenu top={points.y} left={points.x} items={items()} />
      </div>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addNodeDrawer"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "Add a new Node" })}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <div className="offcanvas-body">
          <div>
            {intl.formatMessage({
              id: "Add required values to add the new Node",
            })}
          </div>
          {!!target?.dataItem && (
            <div>
              <p className="fs-4 mt-4">
                {intl.formatMessage({
                  id: "You're adding a new node with parent as",
                })}{" "}
                <kbd className="w-50">
                  {(target?.dataItem?.dataContext as any)?.name ?? ""}
                </kbd>
              </p>
            </div>
          )}
          <div className="mt-4">
            <Formik
              initialValues={{ newNodeName: "", nodeValue: "" }}
              onSubmit={onAddNode}
              validationSchema={Yup.object({
                newNodeName: Yup.string().required("Error"),
                nodeValue: Yup.string().required("Error"),
              })}
            >
              <FormikForm noValidate>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="newNodeName"
                    placeHolder={intl.formatMessage({ id: "Environment" })}
                    label="New node name"
                    type="text"
                    required
                  />
                </div>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="nodeValue"
                    placeHolder={intl.formatMessage({ id: "10" })}
                    label="Enter Node value"
                    type="number"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-secondary">
                  {intl.formatMessage({ id: "ADD" })}
                </button>
              </FormikForm>
            </Formik>
          </div>
        </div>
      </div>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addNodeDrawerProperties"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h3 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "Property Panel" })}
          </h3>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <div className="offcanvas-body">
          {" "}
          <div className="mt-6 border p-4 border-2 border-secondary rounded">
            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">{intl.formatMessage({ id: "Name" })}</h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.name ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">{intl.formatMessage({ id: "Label" })}</h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.label ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">
                {intl.formatMessage({ id: "X Coordinate" })}
              </h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.x ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">
                {intl.formatMessage({ id: "Y Coordinate" })}
              </h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.y ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">{intl.formatMessage({ id: "Value" })}</h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.value ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">
                {intl.formatMessage({ id: "Node Size" })}
              </h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.nodeSize ?? ""}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">
                {intl.formatMessage({ id: "Target Year" })}
              </h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.targetYear ?? "--"}
              </kbd>
            </div>

            <div className="mt-4 d-flex gap-3">
              <h5 className="w-50">
                {intl.formatMessage({ id: "Node Color" })}
              </h5>
              <h5>:</h5>
              <kbd className="w-50">
                {(target?.dataItem?.dataContext as any)?.nodeSettings.fill ??
                  ""}
              </kbd>
            </div>
          </div>
        </div>
      </div>

      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addNodeDrawerProject"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "Add a Project Node" })}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <div className="offcanvas-body">
          <div>
            {intl.formatMessage({
              id: "Add required values to add the new Project",
            })}
          </div>
          {!!target?.dataItem && (
            <div>
              <p className="fs-4 mt-4">
                {intl.formatMessage({
                  id: "You're adding a new Project with parent as",
                })}{" "}
                <kbd className="w-50">
                  {(target?.dataItem?.dataContext as any)?.name ?? ""}
                </kbd>
              </p>
            </div>
          )}
          <div className="mt-4">
            <Formik
              initialValues={{ newNodeName: "", nodeValue: "" }}
              onSubmit={onAddNode}
              validationSchema={Yup.object({
                newNodeName: Yup.string().required("Error"),
                nodeValue: Yup.string().required("Error"),
              })}
            >
              <FormikForm noValidate>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="newNodeName"
                    placeHolder={intl.formatMessage({ id: "Environment" })}
                    label={intl.formatMessage({ id: "New node name" })}
                    type="text"
                    required
                  />
                </div>
                <div className="mt-4 col-10">
                  <FormikInput
                    name="nodeValue"
                    placeHolder={intl.formatMessage({ id: "10" })}
                    label={intl.formatMessage({ id: "Enter Node value" })}
                    type="number"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-secondary">
                  {intl.formatMessage({ id: "ADD" })}
                </button>
              </FormikForm>
            </Formik>
          </div>
        </div>
      </div>
      {/* add new project */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addProject"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "Create an Action Plan" })}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <div className="offcanvas-body">
          {/* <div>Add required values to add the new Project</div> */}
          {/* {!!target?.dataItem && (
            <div>
              <p className="fs-4 mt-4">
                You're adding a new Project
                <kbd>{(target?.dataItem?.dataContext as any)?.name ?? ""}</kbd>
              </p>
            </div>
          )} */}
          <div className="mt-4">
            <Formik
              initialValues={initialValues}
              validationSchema={validationSchema}
              onSubmit={(values, formikHelpers) => {
                handleSubmitProject(values, formikHelpers);
                // Remove the setTimeout and closeButtonRef.current?.click()
              }}
            >
              {({ handleChange, values, submitForm }) => (
                <>
                  <FormikForm>
                    <Form.Group controlId="projectName">
                      <Form.Label>
                        {intl.formatMessage({ id: "Project Name" })}
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="text"
                        name="projectName"
                        placeholder={intl.formatMessage({
                          id: "Enter project name",
                        })}
                        // value={values.projectName}
                        onChange={handleChange}
                      />
                      <ErrorMessage
                        name="projectName"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Form.Group controlId="description" className="mt-3">
                      <Form.Label>
                        {intl.formatMessage({ id: "Description" })}
                      </Form.Label>
                      <Field
                        as="textarea"
                        className="form-control"
                        name="description"
                        placeholder={intl.formatMessage({
                          id: "Enter project description",
                        })}
                        rows={3}
                        // value={values.description}
                        // value="Reducing Scope 1 emissions"
                        onChange={handleChange} // Update Formik state when the input changes
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Form.Group controlId="target" className="mt-3">
                      <Form.Label>
                        {intl.formatMessage({ id: "Target" })}
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="number"
                        name="target"
                        placeholder={intl.formatMessage({
                          id: "Enter Project Target",
                        })}
                        // value={values.budget}
                        onChange={handleChange}
                      />
                      <ErrorMessage
                        name="target"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Form.Group controlId="owner" className="mt-3">
                      <Form.Label>
                        {intl.formatMessage({ id: "Owner" })}
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="text"
                        name="owner"
                        placeholder={intl.formatMessage({
                          id: "Enter Project Owner",
                        })}
                        // value={values.owner}
                        onChange={handleChange}
                      />
                      <ErrorMessage
                        name="owner"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Form.Group controlId="DueDate">
                      <Form.Label>
                        {intl.formatMessage({ id: "Due Date" })}
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="date"
                        name="DueDate"
                        placeholder={intl.formatMessage({
                          id: "Select Due Date",
                        })}
                        // value={values.projectName}
                        onChange={handleChange}
                      />
                      <ErrorMessage
                        name="DueDate"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Formik
                      initialValues={{ SustainabilityGoal: "1" }} // ✅ Default value set to "1"
                      onSubmit={(values) => console.log(values)}
                    >
                      <Form.Group controlId="SustainabilityGoal">
                        <Form.Label>
                          {intl.formatMessage({ id: "Sustainability Goal" })}
                        </Form.Label>
                        <Field
                          as="select"
                          name="SustainabilityGoal"
                          className="form-control"
                          onChange={handleChange}
                        >
                          <option value="">
                            {intl.formatMessage({
                              id: "Select a Sustainability Goal",
                            })}
                          </option>
                          <option value="1">
                            {intl.formatMessage({ id: "Carbon Reduction" })}
                          </option>
                          <option value="2">
                            {intl.formatMessage({ id: "Innovation" })}
                          </option>
                          <option value="3">
                            {intl.formatMessage({ id: "Target Setting" })}
                          </option>
                          <option value="4">
                            {intl.formatMessage({ id: "Renewable Energy" })}
                          </option>
                          <option value="5">
                            {intl.formatMessage({ id: "Reporting" })}
                          </option>
                          <option value="6">
                            {intl.formatMessage({ id: "Other" })}
                          </option>
                        </Field>
                        <ErrorMessage
                          name="SustainabilityGoal"
                          component="div"
                          className="text-danger"
                        />
                      </Form.Group>
                    </Formik>

                    <Form.Group
                      controlId="fileUpload"
                      className="position-relative"
                    >
                      <Form.Label>
                        {intl.formatMessage({ id: "Attachments" })}
                      </Form.Label>

                      <div className="input-group">
                        {/* <Field
                          type="file"
                          name="file"
                          className="form-control"
                          onChange={(event) =>
                            setFieldValue("file", event.currentTarget.files[0])
                          }
                        /> */}
                        {/* Attachment Icon */}
                        <span className="input-group-text">
                          <FaPaperclip />
                        </span>
                      </div>

                      <ErrorMessage
                        name="file"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>

                    <Form.Group controlId="Tags">
                      <Form.Label>
                        # {intl.formatMessage({ id: "Tags" })}{" "}
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="text"
                        name="tags"
                        placeholder={intl.formatMessage({
                          id: "#2030; #Scope3",
                        })}
                        // value={values.projectName}
                        onChange={handleChange}
                      />
                      <ErrorMessage
                        name="Tags"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>
                  </FormikForm>

                  {/* Modal Footer for Submit and Cancel */}
                  <div className="d-flex mt-3 flex-end gap-3">
                    {/* <Button variant="secondary">
                  Cancel
                </Button> */}
                    <Button
                      variant="primary"
                      type="submit"
                      onClick={submitForm}
                    >
                      {intl.formatMessage({ id: "ADD" })}
                    </Button>
                  </div>
                </>
              )}
            </Formik>
          </div>
        </div>
      </div>

      {/* Add Notification */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addNotification"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "Add Notification" })}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <div className="offcanvas-body">
          {/* <div>Add required values to add the new Project</div> */}
          {/* {!!target?.dataItem && (
            <div>
              <p className="fs-4 mt-4">
                You're adding a new Project
                <kbd>{(target?.dataItem?.dataContext as any)?.name ?? ""}</kbd>
              </p>
            </div>
          )} */}
          <div className="mt-4">
            <Formik
              initialValues={initialValuesNotification}
              validationSchema={notifyValidationSchema}
              onSubmit={(values, { resetForm }) => {
                handleSubmitNotification(values);
                setTimeout(() => {
                  toast.success(
                    intl.formatMessage({
                      id: "Notification added successfully",
                    }),
                  );
                  resetForm();
                  closeButtonRef.current?.click();
                }, 500);
              }}
            >
              {({ handleChange, values, submitForm }) => (
                <>
                  <FormikForm>
                    <Form.Group controlId="notifytitle">
                      <Form.Label>
                        {intl.formatMessage({ id: "Notification Title" })}
                        <span className="text-danger">*</span>
                      </Form.Label>
                      <Field
                        as={Form.Control}
                        type="text"
                        name="notifytitle"
                        placeholder={intl.formatMessage({
                          id: "Enter notification title",
                        })}
                        // value={values.notifytitle}
                        onChange={handleChange}
                        required
                      />
                      <ErrorMessage
                        name="notifytitle"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>
                    <Form.Group controlId="description" className="mt-3">
                      <Form.Label>
                        {intl.formatMessage({ id: "Description" })}
                      </Form.Label>
                      <Field
                        as="textarea"
                        className="form-control"
                        name="description"
                        placeholder={intl.formatMessage({
                          id: "Enter project description",
                        })}
                        rows={3}
                        // value={values.description}
                        // value="Reducing Scope 1 emissions"
                        onChange={handleChange} // Update Formik state when the input changes
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-danger"
                      />
                    </Form.Group>
                  </FormikForm>

                  {/* Modal Footer for Submit and Cancel */}
                  <div className="d-flex mt-3 flex-end gap-3">
                    {/* <Button variant="secondary">
                  Cancel
                </Button> */}
                    <Button
                      variant="primary"
                      type="submit"
                      onClick={submitForm}
                    >
                      {intl.formatMessage({ id: "ADD" })}
                    </Button>
                  </div>
                </>
              )}
            </Formik>
          </div>
        </div>
      </div>

      {/* Add Recommend */}
      <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="addNodeDrawerRecommend"
        aria-labelledby="addNodeLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="offcanvasExampleLabel">
            {intl.formatMessage({ id: "AI Recommendations" })}
          </h5>

          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
            ref={closeButtonRef}
          ></button>
        </div>
        <hr className="fs-bold m-0" />
        <div className="offcanvas-body">
          <div className="mt-4 bg-light-primary p-3 py-6 rounded">
            <div>
              <div className="d-flex gap-3">
                <FaSolarPanel className="text-success fs-1 mx-1" />
                <h4>
                  {intl.formatMessage({ id: "Solar Panel Installation" })}
                </h4>
              </div>
            </div>
            <p className="text-muted fs-bold fs-5">
              {intl.formatMessage({
                id: "Potential 40% reduction in grid electricity usage",
              })}
            </p>
            <p className="text-muted fs-6">
              {" "}
              {intl.formatMessage({ id: "Projected Cost saving" })}
              <span className="fs-bold text-dark fs-4 ">
                {intl.formatMessage({ id: "$45.5k" })}
              </span>
            </p>
            <div className="d-flex gap-4">
              <button className="btn btn-sm btn-success  shadow-sm rounded border">
                {intl.formatMessage({ id: "Accept" })}
              </button>
              <button className="btn btn-sm bg-white rounded shadow-sm border">
                {intl.formatMessage({ id: "Discard" })}
              </button>
            </div>
          </div>

          <div className="mt-4 bg-light-success p-3 py-6 rounded">
            <div>
              <div></div>
              <div className="d-flex gap-3">
                <TbBulb className="text-warning fs-1 mx-1" />
                <h4>{intl.formatMessage({ id: "LED Lighting Upgrade" })}</h4>
              </div>
            </div>
            <p className="text-muted fs-bold fs-5">
              {intl.formatMessage({ id: "Reduce lighting energy by 75%" })}
            </p>
            <p className="text-muted fs-6">
              Projected Cost saving{" "}
              <span className="fs-bold text-dark fs-4 ">
                {intl.formatMessage({ id: "$20.5k" })}
              </span>
            </p>
            <div className="d-flex gap-4">
              <button className="btn btn-sm btn-primary  shadow-sm rounded border">
                {intl.formatMessage({ id: "Accept" })}
              </button>
              <button className="btn btn-sm bg-white rounded shadow-sm border">
                {intl.formatMessage({ id: "Discard" })}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* <div
        className="offcanvas offcanvas-end"
        tabIndex={-1}
        id="newsFeedPanel"
        aria-labelledby="newsFeedLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="newsFeedLabel">
            News Feed
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>
        <div className="offcanvas-body">
          <div className="news-article mb-3">
            <h6>Article 1 Heading</h6>
            <p>This is a short description of article 1.</p>
          </div>
          <div className="news-article mb-3">
            <h6>Article 2 Heading</h6>
            <p>This is a short description of article 2.</p>
          </div>
          <div className="news-article">
            <h6>Article 3 Heading</h6>
            <p>This is a short description of article 3.</p>
          </div>
        </div>
      </div> */}
      <Offcanvas
        show={showNewsFeed}
        onHide={() => setShowNewsFeed(false)}
        placement="end"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>
            {intl.formatMessage({ id: "News Feed" })}
          </Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {/* Article 1 */}
          {/* <div className="mb-3 p-3 border rounded">
          <div className="d-flex align-items-center gap-3">
            <img
              src="src/assets/news1.png"
              alt="Article 1"
              className="rounded"
              style={{ width: "80px", height: "80px", objectFit: "cover" }}
            />
            <div>
              <h5 className="fw-bold mb-0">Juniper AI-Native Data Center Assurance</h5>
              <small className="text-muted">09/10/2024</small>
            </div>
          </div>
          <p className="mt-2 text-muted">
            Juniper Networks has launched new AI-driven cloud services and intent-based networking to enhance data center assurance, significantly reducing deployment times and operational costs. The solution offers richer telemetry and proactive AIOps, optimizing network performance for both traditional and emerging AI workloads.
          </p>
        </div> */}

          {/* Article 2 */}
          {/* <div className="mb-3 p-3 border rounded">
          <div className="d-flex align-items-center gap-3">
            <img
              src="src/assets/news2.png"
              alt="Article 2"
              className="rounded"
              style={{ width: "80px", height: "80px", objectFit: "cover" }}
            />
            <div>
              <h5 className="fw-bold mb-0">Juniper Next-Gen Wired/Wireless Access Innovation</h5>
              <small className="text-muted">02/12/2025</small>
            </div>
          </div>
          <p className="mt-2 text-muted">
            Juniper Networks has introduced the EX4000 Series Switches, built on an AI- and cloud-native architecture to deliver rapid deployment, enhanced uptime, and integrated Wi-Fi 7 support. The new switches simplify network operations with Zero-Touch Provisioning and advanced AIOps, while reinforcing Zero Trust security across wired and wireless environments.
          </p>
        </div> */}

          {/* Article 3 */}
          {/* <div className="mb-3 p-3 border rounded">
          <div className="d-flex align-items-center gap-3">
            <img
              src="src/assets/news1.png"
              alt="Article 3"
              className="rounded"
              style={{ width: "80px", height: "80px", objectFit: "cover" }}
            />
            <div>
              <h5 className="fw-bold mb-0">KK Networks Deploys Juniper Cloud Metro</h5>
              <small className="text-muted">02/22/2024</small>
            </div>
          </div>
          <p className="mt-2 text-muted">
            KK Networks has partnered with Juniper Networks to deploy a scalable, energy-efficient Cloud Metro network in Lahore, Pakistan, aimed at improving broadband services for residential and business users. The upgraded network, supported by state-of-the-art automation and intent-based networking, is set to enhance user experience and accommodate rapid traffic growth.
          </p>
        </div> */}
        </Offcanvas.Body>
      </Offcanvas>
    </div>
  );
};

export default InsightsPage;
