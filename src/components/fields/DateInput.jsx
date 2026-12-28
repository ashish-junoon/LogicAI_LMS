import React, { useState, useRef } from "react";
import Icon from "../utils/Icon";

const DateInput = ({
  label,
  name,
  id,
  placeholder,
  onChange,
  onBlur,
  value,
  required,
  disabled,
  max,
  min,
  error,
  type,
}) => {
  const [selectedDate, setSelectedDate] = useState(value || "");
  const inputRef = useRef(null);

  // Need to Review
  // const handleChange = (event) => {
  //     setSelectedDate(event.target.value);
  //     if (onChange) {
  //         onChange(event); // Pass the event to the parent component/Formik
  //     }
  // };

  // convert DD-MM-YYYY ➜ YYYY-MM-DD (only for display)
  const formatDate = (date) => {
    if (!date) return "";
    if (date.includes("-") && date.split("-")[0].length === 2) {
      const [dd, mm, yyyy] = date.split("-");
      return `${yyyy}-${mm}-${dd}`;
    }
    return date;
  };

  const handleClick = () => {
    if (inputRef.current) {
      inputRef.current.showPicker?.();
    }
  };

  // Conditionally compute maxDate only if `max` is a valid number
  let maxDate;
  if (typeof max === "number" && !isNaN(max)) {
    const today = new Date();
    const computedDate = new Date(
      today.getFullYear() - max,
      today.getMonth(),
      today.getDate()
    );
    if (!isNaN(computedDate.getTime())) {
      maxDate = computedDate.toISOString().split("T")[0]; // Format as YYYY-MM-DD
    }
  }

  return (
    <div>
      <label htmlFor={id} className="block mb-0.5 text-sm font-medium text-black">
        {label}
        {required ? <span className="text-red-500 text-sm">*</span> : ""}
      </label>
      <div className="relative w-full">
        <div
          className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-10"
          aria-hidden="true"
        >
          <Icon name="RiCalendarLine" size={16} color="grey" />
        </div>
        <input
          ref={inputRef}
          type={type ? type : "date"}
          name={name}
          id={id}
          placeholder={placeholder}
          className={`${disabled ? "bg-gray-100" : "bg-white"} border border-gray-300 text-gray-800 text-sm uppercase rounded-md focus:ring-primary focus:border-primary block w-full pl-10 py-1.5 focus:shadow-sm focus:outline-light`}
          // value={value}
          value={formatDate(value)}
          onChange={onChange}
          min={min}
          // value={selectedDate}
          // onChange={handleChange}
          onBlur={onBlur}
          disabled={disabled}
          {...(maxDate ? { max: maxDate } : {max:max})}
          style={{
            colorScheme: "dark",
          }}
        />
        <div
          className="absolute inset-0 cursor-pointer"
          onClick={handleClick}
          aria-label="Open date picker"
        ></div>
      </div>

      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
};

export default DateInput;
