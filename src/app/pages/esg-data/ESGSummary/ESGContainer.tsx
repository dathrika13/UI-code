import { ESGCard } from "./ESGCard";
import Action from "./Action";
import CARDS from "./CardsDataList";
import "../ESGMain.scss";

const ESGContainer = () => {
  return (
    <>
      <div className="row">
        {/* <div className="col-12 text-end mb-3 ">
          <button className="btn btn-sm btn-secondary mt-2 importbutton">Import</button>
        </div> */}
        {CARDS.map((card, index) => {
          return <ESGCard key={index} data={card} />;
        })}
      </div>
    </>
  );
};
export default ESGContainer;
