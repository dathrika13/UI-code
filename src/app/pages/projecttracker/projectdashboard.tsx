import dashboardImage from "/dashboard.png";

import React from "react";

const Dashboard = () => {
  return (
    // <div className="container mt-4">
    //     <h3>AutoFill Request(s) Dashboard</h3>
    //     <div className="row">
    //         <div className="col-md-2">
    //             <div className="card pt-5 px-1 text-center " style={{ minHeight: "200px" }}>

    //                 <h5 className="text-start pt-1 px-1">Completed Requests</h5>
    //                 <div className="d-flex flex-column justify-content-center">
    //                     <h2 className="pt-5 px-1">28</h2>
    //                     <p>completed</p>
    //                 </div>

    //             </div>
    //         </div>
    //         <div className="col-md-4">
    //             <div className="card p-3 text-center">
    //                 <h5>Pending Requests</h5>
    //                 <h2>14</h2>
    //                 <p>In Progress</p>
    //             </div>
    //         </div>
    //         <div className="col-md-4">
    //             <div className="card p-3 text-center">
    //                 <h5>Requests by Category</h5>
    //                 <div className="chart-container">
    //                     {/* Pie chart will be inserted here */}
    //                 </div>
    //             </div>
    //         </div>
    //     </div>
    //     <div className="row mt-4">
    //         <div className="col-md-6">
    //             <div className="card p-3 text-center">
    //                 <h5>Additional Data</h5>
    //                 <p>Content goes here</p>
    //             </div>
    //         </div>
    //         <div className="col-md-6">
    //             <div className="card p-3 text-center">
    //                 <h5>Another Section</h5>
    //                 <p>More details</p>
    //             </div>
    //         </div>
    //     </div>
    // </div>
    <div>
      <div
        style={{
          overflowY: "auto",
          maxHeight: "100vh",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <img
          src={dashboardImage}
          alt="dashboard"
          style={{ maxWidth: "100%", height: "auto" }}
        />
      </div>
    </div>
  );
};

export default Dashboard;
