import * as am5 from "@amcharts/amcharts5";
import get from "lodash.get";
import set from "lodash.set";

export const initialX = am5.percent(10);
export const initialY = am5.percent(30);

export const incrementLevel = (level: string) => {
  const newLevel = level.replace(/(\d+)+/g, function (match, number) {
    return `${parseInt(number) + 1}`;
  });
  return newLevel;
};

type IChild = {
  id: number;
  label: string;
  value: string | number;
  icon?: string;
  level: string | null;
  children: any[];
  parentNode: any;
  name: string;
  path: string;
  ycoordinate?: number;
  xcoordinate?: number;
  settings?: { fill?: am5.Color };
};

export const generateAMChartNodes = (data: any[]) => {
  console.log(data, "data");
  let tree: IChild[] = [];
  for (let i = 0; i < data.length; i++) {
    set(data, [i, "parentNode", "children"], []);
    if (!data[i].children) {
      data[i].children = [];
    }
    if (data[i].parentNode?.id) {
      let parent = data
        .filter((elem) => elem.id === data[i].parentNode?.id)
        .pop();
      if (parent && !parent?.children) {
        parent.children = [];
      }
      let children = parent?.children as any;
      let isChildrenAlreadyExist = false;
      for (let j = 0; j < children.length; j++) {
        if (data[i].id === children[j].id) {
          isChildrenAlreadyExist = true;
          break;
        } else {
          isChildrenAlreadyExist = false;
        }
      }
      if (!isChildrenAlreadyExist) {
        (parent?.children as any)?.push({
          ...data[i],
          ...(!!data[i].color && {
            settings: { fill: am5.color(data[i].color!) },
          }),
        });
      }
    } else {
      tree.push({
        ...(data[i] as IChild),
        ...(!!data[i].color && {
          settings: { fill: am5.color(data[i].color!) },
        }),
      });
    }
  }
  const finalTree = [{ ...data[0], name: "Root", path: "0", children: tree }];
  console.log(finalTree, "Final");
  return finalTree;
};
let newData = [
  {
    id: 2464,
    created_on: 1718705299738,
    last_updated_on: 1723816040974,
    created_by: "sundhar.rw1",
    last_updated_by: "sundhar.rw1",
    tenantId: 591,
    level: "L1",
    label: "rwcus.41",
    name: "rwcus.41",
    value: 0,
    description: "rwcus.41",
    link: null,
    color: "#c8640a",
    radius: null,
    xcoordinate: 257.0,
    ycoordinate: 170.41665649414062,
    children: [
      {
        id: 2465,
        created_on: 1718705299738,
        last_updated_on: 1718705299738,
        created_by: "sundhar.rw1",
        last_updated_by: "sundhar.rw1",
        tenantId: 591,
        level: "L2",
        label: "Environment",
        name: "Environment",
        value: 0,
        description: "Environment",
        link: null,
        color: "#00ff00",
        radius: null,
        xcoordinate: 150.0,
        ycoordinate: 150.0,
        children: [
          {
            id: 2468,
            created_on: 1718705299738,
            last_updated_on: 1723881504856,
            created_by: "sundhar.rw1",
            last_updated_by: "sundhar.rw1",
            tenantId: 591,
            level: "L3",
            label: "Scope 1",
            name: "Scope 1",
            value: 0,
            description: "Scope 1",
            link: null,
            color: "#00ff00",
            radius: null,
            xcoordinate: 441.0,
            ycoordinate: -14.472206115722656,
            children: [],
            is_deleted: false,
          },
          {
            id: 2469,
            created_on: 1718705299738,
            last_updated_on: 1723902280920,
            created_by: "sundhar.rw1",
            last_updated_by: "sundhar.rw1",
            tenantId: 591,
            level: "L3",
            label: "Scope 2",
            name: "Scope 2",
            value: 0,
            description: "Scope 2",
            link: null,
            color: "#00ff00",
            radius: null,
            xcoordinate: 315.66668701171875,
            ycoordinate: 73.52777099609375,
            children: [],
            is_deleted: false,
          },
          {
            id: 2470,
            created_on: 1718705299738,
            last_updated_on: 1718705299738,
            created_by: "sundhar.rw1",
            last_updated_by: "sundhar.rw1",
            tenantId: 591,
            level: "L3",
            label: "Scope 3",
            name: "Scope 3",
            value: 0,
            description: "Scope 3",
            link: null,
            color: "#00ff00",
            radius: null,
            xcoordinate: 250.0,
            ycoordinate: 250.0,
            children: [],
            is_deleted: false,
          },
        ],
        is_deleted: false,
      },
      {
        id: 2466,
        created_on: 1718705299738,
        last_updated_on: 1723902267890,
        created_by: "sundhar.rw1",
        last_updated_by: "sundhar.rw1",
        tenantId: 591,
        level: "L2",
        label: "Social",
        name: "Social",
        value: 0,
        description: "Social",
        link: null,
        color: "#ffa500",
        radius: null,
        xcoordinate: 799.2222900390625,
        ycoordinate: 293.9722595214844,
        children: [
          {
            id: 2471,
            created_on: 1718705299738,
            last_updated_on: 1718705299738,
            created_by: "sundhar.rw1",
            last_updated_by: "sundhar.rw1",
            tenantId: 591,
            level: "L3",
            label: "Health & Safety",
            name: "Health & Safety",
            value: 0,
            description: "Health & Safety",
            link: null,
            color: "#ffa500",
            radius: null,
            xcoordinate: 250.0,
            ycoordinate: 200.0,
            children: [],
            is_deleted: false,
          },
          {
            id: 2472,
            created_on: 1718705299738,
            last_updated_on: 1718705299738,
            created_by: "sundhar.rw1",
            last_updated_by: "sundhar.rw1",
            tenantId: 591,
            level: "L3",
            label: "Gender Equality",
            name: "Gender Equality",
            value: 0,
            description: "Gender Equality",
            link: null,
            color: "#ffa500",
            radius: null,
            xcoordinate: 250.0,
            ycoordinate: 300.0,
            children: [],
            is_deleted: false,
          },
        ],
        is_deleted: false,
      },
      {
        id: 2467,
        created_on: 1718705299738,
        last_updated_on: 1718705299738,
        created_by: "sundhar.rw1",
        last_updated_by: "sundhar.rw1",
        tenantId: 591,
        level: "L2",
        label: "Governance",
        name: "Governance",
        value: 0,
        description: "Governance",
        link: null,
        color: "#0000ff",
        radius: null,
        xcoordinate: 150.0,
        ycoordinate: 350.0,
        children: [],
        is_deleted: false,
      },
    ],
    is_deleted: false,
  },
];
const dataOld = [
  {
    name: "Root",
    value: 0,
    children: [
      {
        name: "ACME Corp",
        value: 2,
        color: "red",
        label: "ACME Corp",
        nodeSettings: {
          fill: am5.color("#FE6A35"),
        },
        x: initialX,
        y: initialY,
        children: [
          {
            name: "Environment",
            label: "Environment",
            color: {
              _hex: 13688048,
            },
            x: am5.percent(30),
            y: am5.percent(50),
            nodeSettings: { fill: am5.color(0x4caf50) },
            radius: 35,
            children: [
              {
                name: "Scope1",
                label: "Scope1",
                x: am5.percent(40),
                y: am5.percent(40),
                children: [
                  {
                    name: "Stationary Combustions",
                    label: "Stationary Combustions",
                    value: 1,
                    radius: 50,
                    children: [
                      {
                        name: "Green House Gases",
                        label: "Green House Gases",
                        value: 1,
                      },
                      {
                        name: "Biomass Fuels",
                        label: "Biomass Fuels",
                        value: 1,
                      },
                      {
                        name: "Waste Derived Fuels",
                        label: "Waste Derived Fuels",
                        value: 1,
                      },
                    ],
                  },
                  {
                    name: "Mobile Combustions",
                    label: "Mobile Combustions",
                    value: 1,
                    radius: 40,
                    children: [
                      {
                        name: "Onroad Vehicles",
                        label: "Onroad Vehicles",
                        value: 1,
                        children: [
                          {
                            name: "Passenger Cars",
                            label: "Passenger Cars",
                            value: 1,
                          },
                          {
                            name: "Vans, Pickup Trucks & SUVs",
                            label: "Vans, Pickup Trucks & SUVs",
                            value: 1,
                          },
                          {
                            name: "Heavy-Duty Vehicles",
                            label: "Heavy-Duty Vehicles",
                            value: 1,
                          },
                          {
                            name: "Combination Trucks",
                            label: "Combination Trucks",
                            value: 1,
                          },
                          {
                            name: "Buses ",
                            label: "Buses ",
                            value: 1,
                          },
                        ],
                      },
                      {
                        name: "Nonroad Vehicles",
                        label: "Nonroad Vehicles",
                        value: 1,
                        children: [
                          {
                            name: "Construction Equipment",
                            label: "Construction Equipment",
                            value: 1,
                          },
                          {
                            name: "Agricultural Equipment",
                            label: "Agricultural Equipment",
                            value: 1,
                          },
                          {
                            name: "Heavy-Duty Vehicles",
                            label: "Heavy-Duty Vehicles",
                            value: 1,
                          },
                          {
                            name: "Combination Trucks",
                            label: "Combination Trucks",
                            value: 1,
                          },
                          {
                            name: "Buses ",
                            label: "Buses ",
                            value: 1,
                          },
                        ],
                      },
                      {
                        name: "Waterborne",
                        label: "Waterborne",
                        value: 1,
                      },
                      {
                        name: "Rail",
                        label: "Waterborne",
                        value: 1,
                      },
                      {
                        name: "Air",
                        label: "Air",
                        value: 1,
                      },
                    ],
                  },
                ],
              },
              {
                name: "Scope2",
                label: "Scope2",
                x: am5.percent(42),
                y: am5.percent(50),
                children: [
                  {
                    name: "Energy",
                    label: "Energy",
                    value: 1,
                  },
                  {
                    name: "Oil",
                    label: "Oil",
                    value: 1,
                  },
                  {
                    name: "EV",
                    label: "EV",
                    value: 1,
                  },
                ],
              },
              {
                name: "Scope3",
                label: "Scope3",
                x: am5.percent(42),
                y: am5.percent(65),
                children: [
                  {
                    name: "C1 - PG&S",
                    value: 1,
                    label: "C1 - Purchased goods and services",
                  },
                  {
                    name: "C2 - CG",
                    value: 1,
                    label: "C2 - Capital Goods",
                  },
                  {
                    name: "C3",
                    value: 1,
                    label: "C3-Fuel- and energy-related activities",
                  },
                  {
                    name: "C4",
                    value: 1,
                    label: "C4-Upstream transportation and distribution",
                  },
                  {
                    name: "C5",
                    value: 1,
                    label: "C5-Waste generated in operations",
                  },
                  {
                    name: "C6",
                    value: 1,
                    label: "C6-Business Travel",
                  },
                  {
                    name: "C7",
                    value: 1,
                    label: "C7-Employee Commuting",
                  },
                  {
                    name: "C8",
                    value: 1,
                    label: "C8-Waste generated in operations",
                  },
                  {
                    name: "C9",
                    value: 1,
                    label: "C9-Upstream leased assets",
                  },
                  {
                    name: "C10",
                    value: 1,
                    label: "C10-Processing of sold products",
                  },
                  {
                    name: "C11",
                    value: 1,
                    label: "C11-Use of sold products",
                  },
                  {
                    name: "C12",
                    value: 1,
                    label: "C12-End-of-life treatment of sold products",
                  },
                  {
                    name: "C13",
                    value: 1,
                    label: "C13-Downstream leased assets",
                  },
                  {
                    name: "C14",
                    value: 1,
                    label: "C14-Franchises",
                  },
                  {
                    name: "C15",
                    value: 1,
                    label: "C15-Investments",
                  },
                ],
              },
            ],
          },
          {
            name: "Social",
            label: "Social",
            nodeSettings: {
              fill: am5.color("#FEB803"),
            },
            x: am5.percent(30),
            y: am5.percent(30),
            children: [
              {
                name: "Gender Equality",
                label: "Gender Equality",
                value: 5,
              },
              {
                name: "Health & Saftey",
                label: "Health & Saftey",
                value: 3,
              },
            ],
          },
          {
            name: "Governance",
            label: "Governance",
            nodeSettings: {
              fill: am5.color("#2855C7"),
            },
            x: am5.percent(30),
            y: am5.percent(15),

            children: [
              {
                name: "Board",
                label: "Board",
                children: [
                  {
                    name: "Pay Equality",
                    label: "Pay Equality",
                    value: 1,
                  },
                  {
                    name: "Diversity",
                    label: "Diversity",
                    value: 1,
                  },
                  {
                    name: "F3",
                    label: "F3",
                    value: 1,
                  },
                  {
                    name: "F4",
                    label: "F4",
                    value: 1,
                  },
                  {
                    name: "F5",
                    label: "F5",
                    value: 1,
                  },
                ],
              },
              {
                name: "H",
                label: "H",
                children: [
                  {
                    name: "H1",
                    label: "H1",
                    value: 1,
                  },
                  {
                    name: "H2",
                    label: "H2",
                    value: 1,
                  },
                  {
                    name: "H3",
                    label: "H3",
                    value: 1,
                  },
                  {
                    name: "H4",
                    label: "H4",
                    value: 1,
                  },
                  {
                    name: "H5",
                    label: "H5",
                    value: 1,
                  },
                ],
              },
              {
                name: "DEV",
                label: "DEV",
                children: [
                  {
                    name: "G1",
                    label: "G1",
                    value: 1,
                  },
                  {
                    name: "G2",
                    label: "G2",
                    value: 1,
                  },
                  {
                    name: "G3",
                    label: "G3",
                    value: 1,
                  },
                  {
                    name: "G4",
                    label: "G4",
                    value: 1,
                  },
                  {
                    name: "G5",
                    label: "G5",
                    value: 1,
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
];

// export const data: any[] = [
//   {
//     name: "Root",
//     value: 0,
//     children: [
//       {
//         name: "Supplier360",
//         nodeSize: 50,
//         value: 18,
//         id: 1,
//         label: "Supplier 360",
//         x: 400,
//         y: 200,
//         nodeSettings: {
//           fill: "#C3F09E",
//         },
//         children: [
//           {
//             id: 1,
//             name: "Scope 3",
//             label: "Scope 3",
//             nodeSize: 65,
//             x: 545,
//             y: 148,
//             value: "270,791,225",
//             nodeSettings: {
//               fill: "#94B7EE",
//             },
//             children: [
//               {
//                 name: "Top 5 Suppliers",
//                 label: "Top 5 Suppliers",
//                 nodeSize: 30,
//                 x: 685,
//                 y: 135,
//                 value: "",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//                 children: [
//                   {
//                     name: "MIDDLE EAST GLASS MANUFACTURING CO SAE (GROUP)",
//                     label: "MIDDLE EAST GLASS MANUFACTURING",
//                     nodeSize: 35,
//                     x: 720,
//                     y: 40,
//                     value: "25773.098",
//                     nodeSettings: {
//                       fill: "#94B7EE",
//                     },
//                   },
//                   {
//                     name: "GUALA DISPENSING SPA (GROUP)",
//                     label: "GUALA DISPENSING SPA (GROUP)",
//                     nodeSize: 35,
//                     x: 800,
//                     y: 90,
//                     value: "110,527",
//                     nodeSettings: {
//                       fill: "#94B7EE",
//                     },
//                   },
//                   {
//                     name: "AXIUM PACKAGING LLC",
//                     label: "AXIUM PACKAGING LLC",
//                     nodeSize: 35,
//                     x: 800,
//                     y: 170,
//                     value: "98667.21",
//                     nodeSettings: {
//                       fill: "#94B7EE",
//                     },
//                   },
//                   {
//                     name: "EVIOSYS",
//                     label: "EVIOSYS",
//                     nodeSize: 35,
//                     x: 745,
//                     y: 225,
//                     value: "1,523,111",
//                     nodeSettings: {
//                       fill: "#94B7EE",
//                     },
//                   },
//                   {
//                     name: "Sisecam Glass Packaging",
//                     label: "Sisecam Glass Packaging",
//                     nodeSize: 35,
//                     x: 670,
//                     y: 210,
//                     value: "3621714",
//                     nodeSettings: {
//                       fill: "#94B7EE",
//                     },
//                   },
//                 ],
//               },
//             ],
//           },
//           {
//             name: "Total Emissions",
//             label: "Total Emissions",
//             nodeSize: 30,
//             x: 685,
//             y: 135,
//             value: "",
//             nodeSettings: {
//               fill: "#94B7EE",
//             },
//             children: [
//               {
//                 name: "MIDDLE EAST GLASS MANUFACTURING",
//                 label: "MIDDLE EAST GLASS MANUFACTURING",
//                 nodeSize: 35,
//                 x: 720,
//                 y: 40,
//                 value: "64,309.098",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "GUALA DISPENSING SPA (GROUP)",
//                 label: "GUALA DISPENSING SPA (GROUP)",
//                 nodeSize: 35,
//                 x: 800,
//                 y: 90,
//                 value: "167,528",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "AXIUM PACKAGING",
//                 label: "AXIUM PACKAGING",
//                 nodeSize: 35,
//                 x: 800,
//                 y: 170,
//                 value: "173,539.5",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "EVIOSYS",
//                 label: "EVIOSYS",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "1,697,029",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "TAIWAN GLASS",
//                 label: "TAIWAN GLASS",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "608,980.4",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "ALTIUM PACKAGING",
//                 label: "ALTIUM PACKAGING",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "170,716",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "CKS PACKAGING",
//                 label: "CKS PACKAGING ",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "29,094",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "Tarsons Products",
//                 label: "Tarsons Products",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "16,941.38",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "Spectra Packaging Solutions",
//                 label: "Spectra Packaging Solutions",
//                 nodeSize: 35,
//                 x: 745,
//                 y: 225,
//                 value: "1,779",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "Sisecam Glass Packaging",
//                 label: "Sisecam Glass Packaging",
//                 nodeSize: 35,
//                 x: 670,
//                 y: 210,
//                 value: "11,393,928",
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//             ],
//           },
//           {
//             name: "Reporting",
//             label: "Reporting",
//             nodeSize: 35,
//             x: 627,
//             y: 276,
//             value: 2,
//             nodeSettings: {
//               fill: "#C3F09E",
//             },
//             children: [
//               {
//                 name: "News Letters",
//                 label: "News Letters",
//                 nodeSize: 35,
//                 x: 657,
//                 y: 376,
//                 value: 0,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "Ratings",
//                 nodeSize: 25,
//                 x: 787,
//                 y: 316,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//             ],
//           },
//           {
//             name: "Targets",
//             nodeSize: 35,
//             x: 500,
//             y: 275,
//             value: 3,
//             nodeSettings: {
//               fill: "#F9DBAE",
//             },
//             children: [
//               {
//                 name: "Target Year",
//                 nodeSize: 30,
//                 x: 500,
//                 y: 400,
//                 nodeSettings: {
//                   fill: "#F9DBAE",
//                 },
//                 children: [
//                   {
//                     name: "2025",
//                     nodeSize: 30,
//                     x: 500,
//                     y: 400,
//                     nodeSettings: {
//                       fill: "#F9DBAE",
//                     },
//                     children: [
//                       {
//                         name: "MAJAN GLASS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "BG Container Glass",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "Spectra Packaging",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "CKS PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "CLOSURE SYSTEMS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "PRETIUM PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "POLY-TAINER",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "AIRLITE PLASTICS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2025",
//                       },
//                       {
//                         name: "Abbey Labels",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2028",
//                       },
//                     ],
//                     company1: "MAJAN GLASS",
//                     company2: "BG Container Glass",
//                     company3: "Spectra Packaging",
//                     company4: "CKS PACKAGING",
//                     company5: "CLOSURE SYSTEMS",
//                     company6: "PRETIUM PACKAGING",
//                     company7: "POLY-TAINER",
//                     company8: "AIRLITE PLASTICS",
//                     company9: "Abbey Labels",
//                   },
//                   {
//                     name: "2030",
//                     nodeSize: 30,
//                     x: 560,
//                     y: 425,
//                     nodeSettings: {
//                       fill: "#F9DBAE",
//                     },
//                     children: [
//                       {
//                         name: "ALPLA",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "ALTIUM PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "EVIOSYS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "ROY + LECLAIR EMBALLAGE",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "VIVA HEALTHCARE PACKAGING (USA)",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "ZACROS AMERICA",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "PLASTIREY SA DE CV",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2032",
//                       },
//                       {
//                         name: "Nokia Corporation",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2030",
//                       },
//                       {
//                         name: "TECNOCAP SPA",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2039",
//                       },
//                     ],
//                   },
//                   {
//                     name: "2050",
//                     nodeSize: 30,
//                     x: 620,
//                     y: 400,
//                     nodeSettings: {
//                       fill: "#F9DBAE",
//                     },
//                     children: [
//                       {
//                         name: "EASY PLASTIC CONTAINERS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2040",
//                       },
//                       {
//                         name: "MIDDLE EAST GLASS MANUFACTURING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2040",
//                       },
//                       {
//                         name: "Multi-Color Corporation",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2050",
//                       },
//                       {
//                         name: "Pano Cap Europe GmbH",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2050",
//                       },
//                       {
//                         name: "SAN MIGUEL YAMAMURA PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2050",
//                       },
//                       {
//                         name: "TAIWAN GLASS IND",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2050",
//                       },
//                       {
//                         name: "CHUNJING GLASS PRODUCTS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2060",
//                       },
//                       {
//                         name: "Guangdong Huaxing Glass",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         "Target Year": "2060",
//                       },
//                     ],
//                   },
//                 ],
//               },
//               {
//                 name: "SBti Targets",
//                 nodeSize: 30,
//                 x: 560,
//                 y: 425,
//                 nodeSettings: {
//                   fill: "#F9DBAE",
//                 },
//                 children: [
//                   {
//                     name: "ALPLA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CLOSURE SYSTEMS INTERNATIONAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SILGAN CLOSURES GMBH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AXIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "PRETIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "VIVA HEALTHCARE PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 name: "Net Zero Targets",
//                 nodeSize: 30,
//                 x: 560,
//                 y: 425,
//                 nodeSettings: {
//                   fill: "#F9DBAE",
//                 },
//                 children: [
//                   {
//                     name: "MAJAN GLASS COMPANY SAOG",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SAN MIGUEL YAMAMURA PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AIRLITE PLASTICS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALTIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TAIWAN GLASS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "EASY PLASTIC CONTAINERS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "EVIOSYS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Multi-Color Corporation",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ROY + LECLAIR EMBALLAGE",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 name: "Emission Reduction Targets",
//                 nodeSize: 30,
//                 x: 560,
//                 y: 425,
//                 nodeSettings: {
//                   fill: "#F9DBAE",
//                 },
//                 children: [
//                   {
//                     name: "MAJAN GLASS COMPANY SAOG",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SAN MIGUEL YAMAMURA PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AIRLITE PLASTICS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALTIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TAIWAN GLASS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TECNOCAP",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "EVIOSYS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Multi-Color Corporation",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Spectra Packaging Solutions",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Guangdong Huaxing Glass",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ZACROS AMERICA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "VIVA HEALTHCARE PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Pano Cap Europe GmbH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CKS PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "BG Container Glass Public company limited",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ROY + LECLAIR EMBALLAGE",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//             ],
//           },
//           {
//             name: "Compliance",
//             nodeSize: 40,
//             x: 250,
//             y: 200,
//             value: 6,
//             nodeSettings: {
//               fill: "#C3F09E",
//             },
//             children: [
//               {
//                 name: "ISO Certified",
//                 nodeSize: 20,
//                 x: 150,
//                 y: 150,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [
//                   {
//                     name: "Abbey Labels",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AIRLITE PLASTICS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALPLA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Auxiliar Conservera SA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "BG Container Glass",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CKS PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "EVIOSYS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "GUALA DISPENSING SPA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Guangdong Huaxing Glass",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "MIDDLE EAST GLASS MANUFACTURING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Multi-Color Corporation",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "PRETIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SAN MIGUEL YAMAMURA PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SILGAN CLOSURES",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Spectra Packaging",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TAIWAN GLASS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Sisecam Glass Packaging",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "VIVA HEALTHCARE PACKAGING (USA)",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ZACROS AMERICA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ZHEJIANG Z&Z INDUSTRIAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 name: "Ecovadis",
//                 nodeSize: 20,
//                 x: 150,
//                 y: 200,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [
//                   {
//                     name: "Platinum",
//                     nodeSize: 40,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                     children: [
//                       {
//                         name: "EVIOSYS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                       },
//                     ],
//                   },
//                   {
//                     name: "Bronze",
//                     nodeSize: 40,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                     children: [
//                       {
//                         name: "SILGAN CLOSURES GMBH",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "63/100",
//                       },
//                       {
//                         name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "63/100",
//                       },
//                       {
//                         name: "EASY PLASTIC CONTAINERS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "51/100",
//                       },
//                     ],
//                   },
//                   {
//                     name: "Committed",
//                     nodeSize: 40,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                     children: [
//                       {
//                         name: "ALTIUM PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "47/100",
//                       },
//                       {
//                         name: "GUALA DISPENSING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "47/100",
//                       },
//                       {
//                         name: "ROY + LECLAIR EMBALLAGE",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "47/100",
//                       },
//                       {
//                         name: "VIVA HEALTHCARE PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "49/100",
//                       },
//                       {
//                         name: "AXIUM PACKAGING",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "50/100",
//                       },
//                       {
//                         name: "ZACROS AMERICA",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "50/100",
//                       },
//                       {
//                         name: "ERIE MOLDED PLASTICS",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "51/100",
//                       },
//                       {
//                         name: "ZHEJIANG Z&Z INDUSTRIAL",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "53/100",
//                       },
//                       {
//                         name: "Pano Cap Europe GmbH",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "53/100",
//                       },
//                     ],
//                   },
//                   {
//                     name: "Fast Mover",
//                     nodeSize: 40,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                     children: [
//                       {
//                         name: "CLOSURE SYSTEMS INTERNATIONAL",
//                         nodeSize: 30,
//                         nodeSettings: {
//                           fill: "#C3F09E",
//                         },
//                         value: "44/100",
//                       },
//                     ],
//                   },
//                 ],
//               },
//               {
//                 name: "CDP",
//                 nodeSize: 20,
//                 x: 150,
//                 y: 250,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [
//                   {
//                     name: "SAN MIGUEL YAMAMURA PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "MIDDLE EAST GLASS MANUFACTURING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AIRLITE PLASTICS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TAIWAN GLASS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CLOSURE SYSTEMS INTERNATIONAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "PRETIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALTIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "GUALA DISPENSING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TECNOCAP",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALPLA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SILGAN CLOSURES GMBH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "VIVA HEALTHCARE PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AXIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "PANO CAP EUROPE GMBH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TURKIYE SIŞE VE CAM FABRIKALARİ AS SISECAM",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Abbey Labels Limited",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ZHEJIANG Z&Z INDUSTRIAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 name: "BRSR",
//                 nodeSize: 20,
//                 x: 150,
//                 y: 300,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [
//                   {
//                     name: "Tarsons Products",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 name: "GRI",
//                 nodeSize: 20,
//                 x: 150,
//                 y: 350,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [
//                   {
//                     name: "TAIWAN GLASS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "MIDDLE EAST GLASS MANUFACTURING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AIRLITE PLASTICS",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALTIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "PRETIUM PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CLOSURE SYSTEMS INTERNATIONAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "AXIUM PACKAGING LLC",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CKS PACKAGING INC",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "GUALA DISPENSING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "SILGAN CLOSURES GMBH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "TECNOCAP",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "VIVA HEALTHCARE PACKAGING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALPLA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ZHEJIANG Z&Z INDUSTRIAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//               {
//                 nodeSize: 20,
//                 x: 150,
//                 y: 100,
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 name: "CSRD",
//                 children: [
//                   {
//                     name: "TECNOCAP",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "ALPLA",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Pano Cap Europe GmbH",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "GUALA DISPENSING",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "CLOSURE SYSTEMS INTERNATIONAL",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                   {
//                     name: "Auxiliar Conservera",
//                     nodeSize: 30,
//                     nodeSettings: {
//                       fill: "#C3F09E",
//                     },
//                   },
//                 ],
//               },
//             ],
//           },
//           {
//             name: "Project Tracking",
//             label: "Project Tracking",
//             nodeSize: 30,
//             x: 300,
//             y: 300,
//             value: 3,
//             average: "",
//             nodeSettings: {
//               fill: "#94B7EE",
//             },
//             children: [
//               {
//                 name: "Innovatoin",
//                 nodeSize: 30,
//                 x: 200,
//                 y: 325,
//                 value: 9,
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "Collabaration",
//                 nodeSize: 35,
//                 x: 250,
//                 y: 400,
//                 value: 6,
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//               {
//                 name: "Supply Chain",
//                 nodeSize: 30,
//                 x: 350,
//                 y: 400,
//                 value: 3,
//                 nodeSettings: {
//                   fill: "#94B7EE",
//                 },
//               },
//             ],
//           },
//           {
//             name: "News Feed",
//             label: "News Feed",
//             nodeSize: 25,
//             x: 450,
//             y: 75,
//             average: "",
//             nodeSettings: {
//               fill: "#F9DBAE",
//             },
//             children: [],
//           },
//           {
//             name: "Engagements",
//             label: "Engagements",
//             nodeSize: 45,
//             x: 350,
//             y: 87,
//             value: 30,
//             average: "100",
//             nodeSettings: {
//               fill: "#94B7EE",
//             },
//             children: [
//               {
//                 name: "Active",
//                 label: "Active",
//                 nodeSize: 30,
//                 x: 250,
//                 y: 100,
//                 value: 12,
//                 median: "0",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "No Response",
//                 label: "No Response",
//                 nodeSize: 20,
//                 x: 350,
//                 y: 10,
//                 value: 10,
//                 median: "35",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "Co Innovation",
//                 label: "Co Innovation",
//                 nodeSize: 20,
//                 x: 275,
//                 y: 40,
//                 value: 8,
//                 median: "15",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//             ],
//           },
//           {
//             name: "Risks",
//             label: "Risks",
//             nodeSize: 35,
//             x: 425,
//             y: 350,
//             value: 4,
//             average: "4",
//             nodeSettings: {
//               fill: "#C3F09E",
//             },
//             children: [
//               {
//                 name: "Health",
//                 label: "Health",
//                 nodeSize: 30,
//                 x: 500,
//                 y: 450,
//                 value: 0,
//                 median: "0",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "Social",
//                 label: "Social",
//                 nodeSize: 25,
//                 x: 440,
//                 y: 475,
//                 value: 0,
//                 median: "",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "Finance",
//                 label: "Finance",
//                 nodeSize: 30,
//                 x: 380,
//                 y: 450,
//                 value: 0,
//                 median: "",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//               {
//                 name: "Climate",
//                 label: "Climate",
//                 nodeSize: 25,
//                 x: 325,
//                 y: 400,
//                 value: 0,
//                 median: "",
//                 nodeSettings: {
//                   fill: "#C3F09E",
//                 },
//                 children: [],
//               },
//             ],
//           },
//         ],
//       },
//     ],
//   },
// ];

export const data: any[] = [
  {
    name: "Root",
    value: 0,
    children: [
      {
        name: "Supplier360",
        nodeSize: 50,
        value: 37,
        label: "Supplier 360",
        x: 400,
        y: 200,
        nodeSettings: {
          fill: "#C3F09E",
        },
        children: [
          {
            name: "Scope 3",
            label: "Scope 3",
            nodeSize: 65,
            x: 545,
            y: 148,
            value: "270,791,225",
            nodeSettings: {
              fill: "#94B7EE",
            },
            children: [
              {
                name: "Top 5 Suppliers",
                label: "Top 5 Suppliers",
                nodeSize: 30,
                x: 685,
                y: 135,
                value: "",
                nodeSettings: {
                  fill: "#94B7EE",
                },
                children: [
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING CO SAE (GROUP)",
                    label: "MIDDLE EAST GLASS MANUFACTURING",
                    nodeSize: 35,
                    x: 720,
                    y: 40,
                    value: "25773.098",
                    nodeSettings: {
                      fill: "#94B7EE",
                    },
                  },
                  {
                    name: "GUALA DISPENSING SPA (GROUP)",
                    label: "GUALA DISPENSING SPA (GROUP)",
                    nodeSize: 35,
                    x: 800,
                    y: 90,
                    value: "110,527",
                    nodeSettings: {
                      fill: "#94B7EE",
                    },
                  },
                  {
                    name: "AXIUM PACKAGING LLC",
                    label: "AXIUM PACKAGING LLC",
                    nodeSize: 35,
                    x: 800,
                    y: 170,
                    value: "98667.21",
                    nodeSettings: {
                      fill: "#94B7EE",
                    },
                  },
                  {
                    name: "EVIOSYS",
                    label: "EVIOSYS",
                    nodeSize: 35,
                    x: 745,
                    y: 225,
                    value: "1,523,111",
                    nodeSettings: {
                      fill: "#94B7EE",
                    },
                  },
                  {
                    name: "Sisecam Glass Packaging",
                    label: "Sisecam Glass Packaging",
                    nodeSize: 35,
                    x: 670,
                    y: 210,
                    value: "3621714",
                    nodeSettings: {
                      fill: "#94B7EE",
                    },
                  },
                ],
              },
            ],
          },
          {
            name: "Total Emissions",
            label: "Total Emissions",
            nodeSize: 30,
            x: 685,
            y: 135,
            value: "",
            nodeSettings: {
              fill: "#94B7EE",
            },
            children: [
              {
                name: "MIDDLE EAST GLASS MANUFACTURING",
                label: "MIDDLE EAST GLASS MANUFACTURING",
                nodeSize: 35,
                value: "64,309.098",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "GUALA DISPENSING SPA (GROUP)",
                label: "GUALA DISPENSING SPA (GROUP)",
                nodeSize: 35,
                value: "167,528",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "AXIUM PACKAGING",
                label: "AXIUM PACKAGING",
                nodeSize: 35,
                value: "173,539.5",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "EVIOSYS",
                label: "EVIOSYS",
                nodeSize: 35,
                value: "1,697,029",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "TAIWAN GLASS",
                label: "TAIWAN GLASS",
                nodeSize: 35,
                value: "608,980.4",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "ALTIUM PACKAGING",
                label: "ALTIUM PACKAGING",
                nodeSize: 35,
                value: "170,716",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "CKS PACKAGING",
                label: "CKS PACKAGING ",
                nodeSize: 35,
                x: 745,
                y: 225,
                value: "29,094",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "Tarsons Products",
                label: "Tarsons Products",
                nodeSize: 35,
                x: 745,
                y: 225,
                value: "16,941.38",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "Spectra Packaging Solutions",
                label: "Spectra Packaging Solutions",
                nodeSize: 35,
                x: 745,
                y: 225,
                value: "1,779",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "Sisecam Glass Packaging",
                label: "Sisecam Glass Packaging",
                nodeSize: 35,
                x: 670,
                y: 210,
                value: "11,393,928",
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
            ],
          },
          {
            name: "Reporting",
            label: "Reporting",
            nodeSize: 35,
            x: 627,
            y: 276,
            value: 2,
            nodeSettings: {
              fill: "#C3F09E",
            },
            children: [
              {
                name: "Sustainability Report",
                label: "Sustainability Report",
                nodeSize: 35,
                x: 657,
                y: 376,
                value: 0,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Auxiliar Conservera",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGIN",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam Glass",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "GUALA DISPENSING SPA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Spectra Packaging Solutions Ltd",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "Annual Report",
                nodeSize: 25,
                x: 787,
                y: 316,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Abbey Labels Limited",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AXIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Tarsons Products",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PRECISION CONCEPTS GROUP",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PRETIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "BG Container Glass Public company",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam Glass Packaging",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "Supplier Code of Conduct",
                nodeSize: 25,
                x: 787,
                y: 316,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Auxiliar Conservera SA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Tarsons Products Ltd",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING CO SAE",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA INC",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALTIUM PACKAGING LP",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZACROS AMERICA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "other Reports",
                nodeSize: 25,
                x: 787,
                y: 316,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Auxiliar Conservera",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "SAN MIGUEL YAMAMURA PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZHEJIANG Z&Z INDUSTRIAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "MAJAN GLASS COMPANY SAOG",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TECNOCAP SPA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
            ],
          },
          {
            name: "Targets",
            nodeSize: 35,
            x: 500,
            y: 275,
            value: 3,
            nodeSettings: {
              fill: "#F9DBAE",
            },
            children: [
              {
                name: "Target Year",
                nodeSize: 30,
                x: 500,
                y: 400,
                nodeSettings: {
                  fill: "#F9DBAE",
                },
                children: [
                  {
                    name: "2025",
                    nodeSize: 30,
                    x: 500,
                    y: 400,
                    nodeSettings: {
                      fill: "#F9DBAE",
                    },
                    children: [
                      {
                        name: "MAJAN GLASS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "BG Container Glass",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "Spectra Packaging",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "CKS PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "CLOSURE SYSTEMS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "PRETIUM PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "POLY-TAINER",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "AIRLITE PLASTICS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2025",
                      },
                      {
                        name: "Abbey Labels",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2028",
                      },
                    ],
                    company1: "MAJAN GLASS",
                    company2: "BG Container Glass",
                    company3: "Spectra Packaging",
                    company4: "CKS PACKAGING",
                    company5: "CLOSURE SYSTEMS",
                    company6: "PRETIUM PACKAGING",
                    company7: "POLY-TAINER",
                    company8: "AIRLITE PLASTICS",
                    company9: "Abbey Labels",
                  },
                  {
                    name: "2030",
                    nodeSize: 30,
                    x: 560,
                    y: 425,
                    nodeSettings: {
                      fill: "#F9DBAE",
                    },
                    children: [
                      {
                        name: "ALPLA",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "ALTIUM PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "EVIOSYS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "ROY + LECLAIR EMBALLAGE",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "VIVA HEALTHCARE PACKAGING (USA)",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "ZACROS AMERICA",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "PLASTIREY SA DE CV",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2032",
                      },
                      {
                        name: "Nokia Corporation",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2030",
                      },
                      {
                        name: "TECNOCAP SPA",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2039",
                      },
                    ],
                  },
                  {
                    name: "2050",
                    nodeSize: 30,
                    x: 620,
                    y: 400,
                    nodeSettings: {
                      fill: "#F9DBAE",
                    },
                    children: [
                      {
                        name: "EASY PLASTIC CONTAINERS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2040",
                      },
                      {
                        name: "MIDDLE EAST GLASS MANUFACTURING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2040",
                      },
                      {
                        name: "Multi-Color Corporation",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2050",
                      },
                      {
                        name: "Pano Cap Europe GmbH",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2050",
                      },
                      {
                        name: "SAN MIGUEL YAMAMURA PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2050",
                      },
                      {
                        name: "TAIWAN GLASS IND",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2050",
                      },
                      {
                        name: "CHUNJING GLASS PRODUCTS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2060",
                      },
                      {
                        name: "Guangdong Huaxing Glass",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        "Target Year": "2060",
                      },
                    ],
                  },
                ],
              },
              {
                name: "SBti Targets",
                nodeSize: 30,
                x: 560,
                y: 425,
                nodeSettings: {
                  fill: "#F9DBAE",
                },
                children: [
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                  {
                    name: "CLOSURE SYSTEMS INTERNATIONAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "SAN MIGUEL YAMAMURA PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "ALTIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                  {
                    name: "PRETIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "Abbey Labels Limited",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2028",
                  },
                  {
                    name: "AIRLITE PLASTICS CO",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "BG Container",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "CHUNJING GLASS PRODUCTS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2060",
                  },
                  {
                    name: "CKS PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "EASY PLASTIC CONTAINERS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                  {
                    name: "Guangdong Huaxing Glass",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2060",
                  },
                  {
                    name: "MAJAN GLASS COMPANY SAOG",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING CO SAE",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "Multi-Color Corporation",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "Pano Cap Europe",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "PLASTIREY SA DE CV",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2032",
                  },
                  {
                    name: "POLY-TAINER",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "ROY + LECLAIR EMBALLAGE",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                  {
                    name: "Spectra Packaging Solutions",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2025",
                  },
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2039",
                  },
                  {
                    name: "ZACROS AMERICA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2030",
                  },
                ],
              },
              {
                name: "Net Zero Targets",
                nodeSize: 30,
                x: 560,
                y: 425,
                nodeSettings: {
                  fill: "#F9DBAE",
                },
                children: [
                  {
                    name: "MAJAN GLASS COMPANY SAOG",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "SAN MIGUEL YAMAMURA PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "AIRLITE PLASTICS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2040",
                  },
                  {
                    name: "ALTIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "EASY PLASTIC CONTAINERS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "Multi-Color Corporation",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "Guangdong Huaxing",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2060",
                  },
                  {
                    name: "Pano Cap Europe",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "TECNOCAP SPA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2039",
                  },
                  {
                    name: "ZACROS AMERICA INC",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2050",
                  },
                  {
                    name: "ROY + LECLAIR EMBALLAGE",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    "Target Year": "2045",
                  },
                ],
              },
            ],
          },
          {
            name: "Compliance",
            nodeSize: 40,
            x: 250,
            y: 200,
            value: 6,
            nodeSettings: {
              fill: "#C3F09E",
            },
            children: [
              {
                name: "ISO Certified",
                nodeSize: 20,
                x: 150,
                y: 150,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Abbey Labels",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AIRLITE PLASTICS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Auxiliar Conservera SA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "BG Container Glass",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "CKS PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "EVIOSYS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "GUALA DISPENSING SPA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Guangdong Huaxing Glass",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Multi-Color Corporation",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PRETIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "SAN MIGUEL YAMAMURA PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "SILGAN CLOSURES",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Spectra Packaging",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Sisecam Glass Packaging",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING (USA)",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZACROS AMERICA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZHEJIANG Z&Z INDUSTRIAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "Ecovadis",
                nodeSize: 20,
                x: 150,
                y: 200,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Platinum",
                    nodeSize: 40,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    children: [
                      {
                        name: "EVIOSYS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                      },
                    ],
                  },
                  {
                    name: "Bronze",
                    nodeSize: 40,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    children: [
                      {
                        name: "SILGAN CLOSURES GMBH",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "63/100",
                      },
                      {
                        name: "Turkiye Sise ve Cam Fabrikalari AS Sisecam",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "63/100",
                      },
                      {
                        name: "EASY PLASTIC CONTAINERS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "51/100",
                      },
                    ],
                  },
                  {
                    name: "Committed",
                    nodeSize: 40,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    children: [
                      {
                        name: "ALTIUM PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "47/100",
                      },
                      {
                        name: "GUALA DISPENSING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "47/100",
                      },
                      {
                        name: "ROY + LECLAIR EMBALLAGE",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "47/100",
                      },
                      {
                        name: "VIVA HEALTHCARE PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "49/100",
                      },
                      {
                        name: "AXIUM PACKAGING",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "50/100",
                      },
                      {
                        name: "ZACROS AMERICA",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "50/100",
                      },
                      {
                        name: "ERIE MOLDED PLASTICS",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "51/100",
                      },
                      {
                        name: "ZHEJIANG Z&Z INDUSTRIAL",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "53/100",
                      },
                      {
                        name: "Pano Cap Europe GmbH",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "53/100",
                      },
                    ],
                  },
                  {
                    name: "Fast Mover",
                    nodeSize: 40,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                    children: [
                      {
                        name: "CLOSURE SYSTEMS INTERNATIONAL",
                        nodeSize: 30,
                        nodeSettings: {
                          fill: "#C3F09E",
                        },
                        value: "44/100",
                      },
                    ],
                  },
                ],
              },
              {
                name: "CDP",
                nodeSize: 20,
                x: 150,
                y: 250,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "SAN MIGUEL YAMAMURA PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AIRLITE PLASTICS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "CLOSURE SYSTEMS INTERNATIONAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PRETIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALTIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "GUALA DISPENSING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TECNOCAP",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "SILGAN CLOSURES GMBH",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AXIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PANO CAP EUROPE GMBH",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TURKIYE SIŞE VE CAM FABRIKALARİ AS SISECAM",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Abbey Labels Limited",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZHEJIANG Z&Z INDUSTRIAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "BRSR",
                nodeSize: 20,
                x: 150,
                y: 300,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "Tarsons Products",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                name: "GRI",
                nodeSize: 20,
                x: 150,
                y: 350,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [
                  {
                    name: "TAIWAN GLASS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "MIDDLE EAST GLASS MANUFACTURING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AIRLITE PLASTICS",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALTIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "PRETIUM PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "CLOSURE SYSTEMS INTERNATIONAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "AXIUM PACKAGING LLC",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "CKS PACKAGING INC",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "GUALA DISPENSING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "SILGAN CLOSURES GMBH",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "TECNOCAP",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "VIVA HEALTHCARE PACKAGING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ZHEJIANG Z&Z INDUSTRIAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
              {
                nodeSize: 20,
                x: 150,
                y: 100,
                nodeSettings: {
                  fill: "#C3F09E",
                },
                name: "CSRD",
                children: [
                  {
                    name: "TECNOCAP",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "ALPLA",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Pano Cap Europe GmbH",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "GUALA DISPENSING",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "CLOSURE SYSTEMS INTERNATIONAL",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                  {
                    name: "Auxiliar Conservera",
                    nodeSize: 30,
                    nodeSettings: {
                      fill: "#C3F09E",
                    },
                  },
                ],
              },
            ],
          },
          {
            name: "Project Tracking",
            label: "Project Tracking",
            nodeSize: 30,
            x: 300,
            y: 300,
            value: 3,
            average: "",
            nodeSettings: {
              fill: "#94B7EE",
            },
            children: [
              {
                name: "Innovatoin",
                nodeSize: 30,
                x: 200,
                y: 325,
                value: 9,
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "Collabaration",
                nodeSize: 35,
                x: 250,
                y: 400,
                value: 6,
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
              {
                name: "Supply Chain",
                nodeSize: 30,
                x: 350,
                y: 400,
                value: 3,
                nodeSettings: {
                  fill: "#94B7EE",
                },
              },
            ],
          },
          {
            name: "News Feed",
            label: "News Feed",
            nodeSize: 25,
            x: 450,
            y: 75,
            average: "",
            nodeSettings: {
              fill: "#F9DBAE",
            },
            children: [],
          },
          {
            name: "Engagements",
            label: "Engagements",
            nodeSize: 45,
            x: 350,
            y: 87,
            value: 30,
            average: "100",
            nodeSettings: {
              fill: "#94B7EE",
            },
            children: [
              {
                name: "Active",
                label: "Active",
                nodeSize: 30,
                x: 250,
                y: 100,
                value: 12,
                median: "0",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
              {
                name: "No Response",
                label: "No Response",
                nodeSize: 20,
                x: 350,
                y: 10,
                value: 10,
                median: "35",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
              {
                name: "Co Innovation",
                label: "Co Innovation",
                nodeSize: 20,
                x: 275,
                y: 40,
                value: 8,
                median: "15",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
            ],
          },
          {
            name: "Risks",
            label: "Risks",
            nodeSize: 35,
            x: 425,
            y: 350,
            value: 4,
            average: "4",
            nodeSettings: {
              fill: "#C3F09E",
            },
            children: [
              {
                name: "Health",
                label: "Health",
                nodeSize: 30,
                x: 500,
                y: 450,
                value: 0,
                median: "0",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
              {
                name: "Social",
                label: "Social",
                nodeSize: 25,
                x: 440,
                y: 475,
                value: 0,
                median: "",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
              {
                name: "Finance",
                label: "Finance",
                nodeSize: 30,
                x: 380,
                y: 450,
                value: 0,
                median: "",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
              {
                name: "Climate",
                label: "Climate",
                nodeSize: 25,
                x: 325,
                y: 400,
                value: 0,
                median: "",
                nodeSettings: {
                  fill: "#C3F09E",
                },
                children: [],
              },
            ],
          },
        ],
      },
    ],
  },
];
