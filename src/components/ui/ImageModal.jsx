import React, { useState, useRef, useEffect } from "react";
import "../../assets/css/ui/ImageModal.css";

const ImageModal = ({ isOpen, onClose, src, alt, title }) => {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Referencias para gestos touch (pinch-to-zoom y arrastre)
  const touchStartRef = useRef({
    distance: 0,
    x: 0,
    y: 0,
    initialScale: 1,
    initialPos: { x: 0, y: 0 },
    lastTap: 0,
  });

  const imgRef = useRef(null);

  // Reiniciar zoom y posición al abrir/cambiar imagen
  useEffect(() => {
    if (isOpen) {
      setScale(1);
      setPosition({ x: 0, y: 0 });
      // Evitar scroll en el fondo al estar abierto el modal
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen, src]);

  // Manejo de tecla Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleZoomIn = (e) => {
    e?.stopPropagation();
    setScale((prev) => Math.min(prev + 0.5, 4));
  };

  const handleZoomOut = (e) => {
    e?.stopPropagation();
    setScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetZoom = (e) => {
    e?.stopPropagation();
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  // Doble toque (Double tap) en móvil para alternar zoom
  const handleTouchStart = (e) => {
    if (e.touches.length === 1) {
      const now = Date.now();
      const timeSinceLastTap = now - touchStartRef.current.lastTap;

      if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
        // Doble tap detectado
        e.preventDefault();
        setScale((prev) => {
          if (prev > 1) {
            setPosition({ x: 0, y: 0 });
            return 1;
          } else {
            return 2.5;
          }
        });
      } else {
        // Inicio de posible arrastre con 1 dedo cuando hay zoom
        touchStartRef.current.x = e.touches[0].clientX - position.x;
        touchStartRef.current.y = e.touches[0].clientY - position.y;
        touchStartRef.current.initialPos = { ...position };
      }
      touchStartRef.current.lastTap = now;
    } else if (e.touches.length === 2) {
      // Pinch to zoom: calcular distancia inicial entre los 2 dedos
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchStartRef.current.distance = dist;
      touchStartRef.current.initialScale = scale;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 1 && scale > 1) {
      // Arrastrar imagen cuando está aumentada
      e.preventDefault();
      const newX = e.touches[0].clientX - touchStartRef.current.x;
      const newY = e.touches[0].clientY - touchStartRef.current.y;
      setPosition({ x: newX, y: newY });
    } else if (e.touches.length === 2) {
      // Pinch zoom activo
      e.preventDefault();
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      if (touchStartRef.current.distance > 0) {
        const factor = dist / touchStartRef.current.distance;
        const newScale = Math.min(
          Math.max(touchStartRef.current.initialScale * factor, 1),
          4
        );
        setScale(newScale);
        if (newScale === 1) {
          setPosition({ x: 0, y: 0 });
        }
      }
    }
  };

  const handleTouchEnd = (e) => {
    if (scale <= 1) {
      setPosition({ x: 0, y: 0 });
    }
  };

  // Soporte de mouse para arrastrar cuando hay zoom (en desktop)
  const handleMouseDown = (e) => {
    if (scale > 1) {
      e.preventDefault();
      setIsDragging(true);
      touchStartRef.current.x = e.clientX - position.x;
      touchStartRef.current.y = e.clientY - position.y;
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && scale > 1) {
      e.preventDefault();
      setPosition({
        x: e.clientX - touchStartRef.current.x,
        y: e.clientY - touchStartRef.current.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div className="image-modal-overlay" onClick={onClose}>
      <div className="image-modal-header" onClick={(e) => e.stopPropagation()}>
        {title && <span className="image-modal-title">{title}</span>}
        <button
          className="image-modal-btn close-btn"
          onClick={onClose}
          aria-label="Cerrar vista previa"
        >
          <i className="bi bi-x-lg"></i>
        </button>
      </div>

      <div
        className="image-modal-viewport"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt || "Imagen de servicio"}
          className="image-modal-img"
          draggable={false}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            cursor: scale > 1 ? (isDragging ? "grabbing" : "grab") : "zoom-in",
          }}
          onClick={(e) => {
            // Si hace click directo y no tiene zoom, ampliar
            if (scale === 1) handleZoomIn(e);
          }}
        />
      </div>

      {/* Barra de controles inferior optimizada para móvil */}
      <div className="image-modal-controls" onClick={(e) => e.stopPropagation()}>
        <button
          className="image-modal-btn"
          onClick={handleZoomOut}
          disabled={scale <= 1}
          aria-label="Alejar"
        >
          <i className="bi bi-dash-lg"></i>
        </button>
        <span className="image-modal-scale-indicator">
          {Math.round(scale * 100)}%
        </span>
        <button
          className="image-modal-btn"
          onClick={handleZoomIn}
          disabled={scale >= 4}
          aria-label="Acercar"
        >
          <i className="bi bi-plus-lg"></i>
        </button>
        {scale > 1 && (
          <button
            className="image-modal-btn reset-btn"
            onClick={handleResetZoom}
            aria-label="Restablecer"
          >
            <i className="bi bi-arrow-counterclockwise"></i>
          </button>
        )}
      </div>

      <div className="image-modal-hint">
        Toca dos veces o pellizca para hacer zoom
      </div>
    </div>
  );
};

export default ImageModal;
