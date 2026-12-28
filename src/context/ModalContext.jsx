import { createContext, useContext, useEffect, useState } from "react";
import ModalPopup from "../components/utils/ModalPopup";

const ModalContext = createContext();

export const ModalProvider = ({ children }) => {
  const [modal, setModal] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    duration: 5000,
    showOkButton: false,
  });

  const showModal = ({
    type = "info",
    title = "",
    message = "",
    duration = 5000,
    showOkButton = false,
  }) => {
    setModal({
      open: true,
      type,
      title,
      message,
      duration,
      showOkButton,
    });
  };

  const closeModal = () => {
    setModal((prev) => ({
      ...prev,
      open: false,
    }));
  };

  useEffect(() => {
    // OK button mode => no auto close
    if (!modal.open || modal.showOkButton) return;

    const timer = setTimeout(() => {
      closeModal();
    }, modal.duration);

    return () => clearTimeout(timer);
  }, [modal.open, modal.duration, modal.showOkButton]);

  return (
    <ModalContext.Provider value={{ showModal, closeModal }}>
      {children}

      <ModalPopup
        {...modal}
        onClose={closeModal}
      />
    </ModalContext.Provider>
  );
};

export const useModal = () => useContext(ModalContext);