import "./loader.css";
import loaderIcon from "/loader.gif";
const Loaders = () => {
  const showHideClassName = true ? "modal display-block" : "modal display-none";

  return (
    <div className={showHideClassName}>
      <section className="modal-main pt-10 pb-5 px-2">
        <img className="img-fluid " src={loaderIcon} alt="Loder Icon"></img>
      </section>
    </div>
  );
};
export default Loaders;
