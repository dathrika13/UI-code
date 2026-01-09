import clsx from "clsx";
import Electrictiy from "./icons/electricity.png";
import recycling from "./icons/recycling.png";
import waterTap from "./icons/water-tap.png";
import BusStation from "./icons/bus-station.png";
import Fuel from "./icons/fuel.png";
import stationaryCombustion from "./icons/stationary-combustion.png";
import RefrigerationAC from "./icons/refrigeration.png";
import Purchasing from "./icons/purchasing.png";
import Action from "./Action";

const CARDS = [
  {
    title: "Electricity",
    used: "0 MW",
    emissions: "0 Mtons",
    logo: <img src={Electrictiy} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"In Progress"} className={"badge-primary"} />,
    border: "border-primary",
  },
  {
    title: "Water",
    used: "0 ML",
    emissions: "0 Mtons",
    logo: <img src={waterTap} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"In Progress"} className={"badge-primary"} />,
    border: "border-primary",
  },
  {
    title: "Waste",
    used: "0 Kgs",
    emissions: "0 MT",
    logo: <img src={recycling} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"In Progress"} className={"badge-primary"} />,
    border: "border-primary",
  },
  {
    title: "Fuel",
    used: "0 gal",
    emissions: "0 pounds",
    logo: <img src={Fuel} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"Overdue"} className={"badge-danger"} />,
    border: "border-danger",
  },
  {
    title: "Stationary Combustion",
    used: "0 therms",
    emissions: "0 MT",
    logo: (
      <img
        src={stationaryCombustion}
        alt=""
        style={{
          width: 70,
          height: 70,
          margin: "auto",
          marginTop: "-20px",
          marginLeft: "-10px",
        }}
      />
    ),
    action: <Action title={"Overdue"} className={"badge-danger"} />,
    border: "border-danger",
  },
  {
    title: "Refrigeration and A/C",
    used: "0 TR",
    emissions: "0 Mtons",
    logo: (
      <img
        src={RefrigerationAC}
        alt=""
        style={{
          width: 70,
          height: 70,
          margin: "auto",
          marginTop: "-20px",
          marginLeft: "-10px",
        }}
      />
    ),
    action: <Action title={"In progress"} className={"badge-primary"} />,
    border: "border-primary",
  },
  {
    title: "Purchased Goods",
    used: "0 USD",
    emissions: "0 Mtons",
    logo: <img src={Purchasing} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"Current"} className={"badge-success"} />,
    border: "border-success",
    sapIcon: true,
  },
  {
    title: "Travel and Commute",
    used: "0 Km",
    emissions: "0 Mtons",
    logo: <img src={BusStation} alt="" style={{ width: 50, height: 50 }} />,
    action: <Action title={"In Progress"} className={"badge-primary"} />,
    border: "border-primary",
  },
];

export default CARDS;
