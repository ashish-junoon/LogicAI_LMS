import React, { useEffect, useState } from "react";

const ModalPopup = ({
  open,
  type,
  title,
  message,
  duration,
  showOkButton,
  onClose,
}) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => {
        setShow(true);
      });
    } else {
      setShow(false);
    }
  }, [open]);

  if (!open) return null;

  const modalConfig = {
    success: {
      icon: "✓",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      progress: "bg-green-500",
    },

    error: {
      icon: "✕",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      progress: "bg-red-500",
    },

    warning: {
      icon: "!",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
      progress: "bg-yellow-500",
    },

    info: {
      icon: "i",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      progress: "bg-blue-500",
    },
  };

  const config = modalConfig[type] || modalConfig.info;

  return (
    <div
      onClick={onClose}
      className={`
        fixed inset-0 z-[9999]
        flex items-center justify-center
        bg-black/40 backdrop-blur-[2px]
        transition-all duration-300 ease-out
        ${show ? "opacity-100" : "opacity-0"}
      `}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`
          relative w-[400px] max-w-[90%]
          overflow-hidden rounded-2xl
          bg-white p-7 text-center
          shadow-2xl

          transform transition-all duration-300
          ease-[cubic-bezier(0.34,1.56,0.64,1)]

          ${
            show
              ? "translate-y-0 scale-100 opacity-100"
              : "translate-y-5 scale-90 opacity-0"
          }
        `}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="
            absolute right-4 top-3
            text-2xl text-gray-400
            transition-all duration-200
            hover:scale-110 hover:text-gray-700
          "
        >
          ×
        </button>

        {/* Icon */}
        <div
          className={`
            mx-auto mb-4
            flex h-16 w-16
            items-center justify-center
            rounded-full
            text-3xl font-bold
            ${config.iconBg}
            ${config.iconColor}

            transition-all duration-500
            ${show ? "scale-100 rotate-0" : "scale-50 rotate-[-20deg]"}
          `}
        >
          {config.icon}
        </div>

        {/* Title */}
        <h2
          className={`
            mb-2 text-xl font-semibold text-gray-800
            transition-all duration-500 delay-100
            ${show ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}
          `}
        >
          {title}
        </h2>

        {/* Message */}
        <p
          className={`
            text-sm leading-6 text-gray-500
            transition-all duration-500 delay-150
            ${show ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}
          `}
        >
          {message}
        </p>

        {/* OK Button */}
        {/* {showOkButton && ( */}
          <button
            onClick={onClose}
            className="
              mt-6 rounded-lg
              bg-primary px-6 py-2
              text-sm font-medium text-white
              transition-all duration-200
              hover:bg-primary/80
              active:scale-95
            "
          >
            OK
          </button>
        {/* )} */}

        {/* Progress Bar */}
        {/* {!showOkButton && (
          <div className="mt-6 h-1 overflow-hidden rounded-full bg-gray-200">
            <div
              className={`h-full ${config.progress}`}
              style={{
                animation: `modalProgress ${duration}ms linear forwards`,
              }}
            />
          </div>
        )} */}
      </div>

      <style>
        {`
          @keyframes modalProgress {
            from {
              width: 100%;
            }

            to {
              width: 0%;
            }
          }
        `}
      </style>
    </div>
  );
};

export default ModalPopup;