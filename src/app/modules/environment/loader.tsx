export const Loader = () => {
  const styles = {
    height: "50vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  };
  return (
    <div className="loader" style={styles}>
      <div className="spinner-border text-muted" />
    </div>
  );
};
