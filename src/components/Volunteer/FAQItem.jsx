import React, { useState } from "react";

const FAQItem = ({ question, answer }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-white rounded-3 border mb-3 overflow-hidden shadow-sm">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-100 px-4 py-3 d-flex align-items-center justify-content-between text-start border-0 bg-transparent fw-bold text-dark"
        style={{ fontFamily: "'Poppins', sans-serif" }}
        aria-expanded={isOpen}
      >
        <span>{question}</span>
        <i className={`fas ${isOpen ? "fa-chevron-up text-warning" : "fa-chevron-down text-secondary"}`}></i>
      </button>
      {isOpen && (
        <div
          className="px-4 pb-3 pt-1 border-top text-secondary"
          style={{ fontFamily: "'Inter', sans-serif", lineHeight: "1.6" }}
        >
          {answer}
        </div>
      )}
    </div>
  );
};

export default FAQItem;