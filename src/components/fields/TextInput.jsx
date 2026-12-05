import { useState } from "react";
import Icon from "../utils/Icon";

const maskValue = (value) => {
    if (value === null || value === undefined || value === "") return value;

    const stringValue = String(value);
    return stringValue.length <= 4
        ? stringValue
        : `${"X".repeat(stringValue.length - 4)}${stringValue.slice(-4)}`;
};

function TextInput({ label, icon, type="text", name, id, placeholder, onChange, onBlur, value, required, disabled, maxLength, style, readOnly, masked=false, hideEye=true }) {
    const [showPassword, setShowPassword] = useState(false);
    const showVisibilityToggle =
        (masked && (disabled || readOnly)) ||
        (type === "password" && !hideEye);
    const shouldMask = masked && (disabled || readOnly) && !showPassword;
    const displayValue = shouldMask ? maskValue(value) : value;

    const togglePassword = () => {
        setShowPassword(prevState => !prevState);
    };

    return (
        <div>
            <label htmlFor={id} className="block mb-0.5 text-sm font-medium text-gray-700">
                {label}{required ? <span className="text-red-500 text-sm"> *</span> : ""}
            </label>
            <div className="relative">
                {icon && <div className="absolute inset-y-0 inset-s-0 flex items-center ps-2 pointer-events-none">
                    <Icon name={icon} size={20} />
                </div>}

                <input
                    readOnly={readOnly}
                    type={showPassword ? "text" : type}
                    min={type === 'number' && 0}
                    name={name}
                    id={id}
                    placeholder={placeholder}
                    onChange={onChange}
                    onBlur={onBlur}
                    value={displayValue}
                    autoComplete="off"
                    disabled={disabled}
                    maxLength={maxLength}
                    spellCheck="false"
                    // className={`bg-white border border-gray-300 text-gray-800 text-sm rounded focus:ring-1 focus:ring-primary focus:border-primary outline-0 block w-full ${icon ? "ps-10" : "px-2"} p-1 focus:shadow-sm focus:outline-light ${disabled ? " bg-zinc-100" : ""} ${style}`}
                    className={`bg-white border border-gray-300 text-gray-700 text-sm rounded-md focus:ring-0.5 focus:ring-primary focus:border-primary outline-0 block w-full ${icon ? "ps-10" : "px-2"} py-1.5 ${showVisibilityToggle ? "pe-10" : ""} focus:shadow-sm focus:outline-light ${disabled ? "bg-zinc-100" : ""} ${style} ${readOnly && 'bg-gray-500'}`}
                />
                {/* rounded-lg border border-gray-300 px-3 py-2 text-sm */}
                {showVisibilityToggle && (
                    <button
                        type="button"
                        onClick={togglePassword}
                        className="absolute inset-y-0 inset-e-0 flex items-center pe-3.5 pointer-events-auto"
                        aria-label={showPassword ? "Hide value" : "Show value"}
                        title={showPassword ? "Hide value" : "Show value"}
                    >
                        <Icon name={showPassword ? "RiEyeOffLine" : "RiEyeLine"} color="black" size={20} />
                    </button>
                )}
            </div>
        </div>
    );
}

export default TextInput;
