import React, { useState } from "react";
import "../../assets/css/ui/ServiceCard.css";
import ImageModal from "./ImageModal";

const ServiceCard = ({
  title,
  description,
  price,
  deposit,
  image,
  duration,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="service-card">
        {image ? (
          <div
            className="service-card-image-wrapper"
            onClick={() => setIsModalOpen(true)}
            role="button"
            tabIndex={0}
            aria-label={`Ver imagen ampliada de ${title}`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setIsModalOpen(true);
              }
            }}
          >
            <img
              src={image}
              alt={title}
              className="service-card-image"
              onError={(e) => {
                console.error("Error cargando imagen:", image);
                e.target.style.display = "none";
              }}
            />
            <span className="service-card-zoom-badge">
              <i className="bi bi-arrows-fullscreen"></i> Ver
            </span>
          </div>
        ) : (
          <div className="service-card-image-placeholder">
            Sin imagen
          </div>
        )}
        <div className="service-card-content">
          <h3 className="service-card-title">{title}</h3>
          {description && (
            <p className="service-card-description">{description}</p>
          )}
          <div className="service-card-details">
            <span className="service-card-duration">
              <i className="bi bi-clock"></i> {duration}
            </span>
            <div className="service-card-pricing">
              <p className="service-card-price">
                {price ? `$${price}` : "Consultar precio"}
              </p>
              <p className="service-card-deposit">
                Seña: {deposit ? `$${deposit}` : "Consultar"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {image && (
        <ImageModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          src={image}
          alt={title}
          title={title}
        />
      )}
    </>
  );
};

export default ServiceCard;
