import React from "react";

const AjudaCard = ({ title, description, iconClass, iconBgClass, actionElement }) => {
  return (
    <div className="col-12 col-md-4">
      <div className="card h-100 p-4 text-center shadow-sm border rounded-4">
        <div
          className={`rounded-3 d-flex align-items-center justify-content-center mx-auto mb-4 ${iconBgClass}`}
          style={{ width: "64px", height: "64px" }}
        >
          <i className={`fas ${iconClass} fa-lg text-white`}></i>
        </div>
        <h3 className="fw-bold h5 text-dark mb-3" style={{ fontFamily: "'Poppins', sans-serif" }}>
          {title}
        </h3>
        <p className="text-muted small mb-4" style={{ fontFamily: "'Inter', sans-serif", lineHeight: "1.6" }}>
          {description}
        </p>
        <div className="mt-auto w-100">
          {actionElement}
        </div>
      </div>
    </div>
  );
};

export default AjudaCard;
