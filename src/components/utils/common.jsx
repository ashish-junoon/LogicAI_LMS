import { toast } from "react-toastify";

// function colorFor(name) {
//   let hash = 0;
//   for (let i = 0; i < name?.length; i++) hash = name?.charCodeAt(i) + ((hash << 5) - hash);
//   return PALETTE[Math.abs(hash) % PALETTE.length];
// }

// const PALETTE = [
//   "bg-primary",
//   "bg-[#0E7C7B]",
//   "bg-[#7C5CBF]",
//   "bg-[#B4691E]",
//   "bg-[#3B7A57]",
//   "bg-[#B4467A]",
// ];

// const SIZES = {
//   sm: "h-8 w-8 text-xs",
//   md: "h-10 w-10 text-sm",
//   lg: "h-12 w-12 text-base",
// };

// export default function Avatar({ name, size = "md", ring = false }) {
//   const initials = name
//     ?.split(" ")
//     .map((n) => n[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   return (
//     <div
//       className={[
//         "flex shrink-0 items-center justify-center rounded-full font-semibold text-white",
//         colorFor(name),
//         SIZES[size],
//         ring ? "ring-2 ring-white/80" : "",
//       ].join(" ")}
//     >
//       {initials}
//     </div>
//   );
// }

import { useState } from "react";
import axios from "axios";

const PALETTE = [
  "bg-primary",
  "bg-[#0E7C7B]",
  "bg-[#7C5CBF]",
  "bg-[#B4691E]",
  "bg-[#3B7A57]",
  "bg-[#B4467A]",
];

const SIZES = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

function colorFor(name = "") {
  let hash = 0;

  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export default function Avatar({
  name = "",
  size = "md",
  ring = false,
  image,
}) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const initials = String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <div
        onClick={() => image && setIsPreviewOpen(true)}
        className={[
          "flex shrink-0 items-center justify-center rounded-full overflow-hidden font-semibold text-white",
          SIZES[size] || SIZES.md,
          image
            ? "bg-gray-100 cursor-pointer hover:opacity-80"
            : colorFor(name),
          ring ? "ring-2 ring-white/80" : "",
        ].join(" ")}
      >
        {image ? (
          <img
            src={image}
            className="h-full w-full object-cover"
            alt={name || "Avatar"}
          />
        ) : (
          initials || "?"
        )}
      </div>

      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div
            className="relative max-w-[90vw] max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsPreviewOpen(false)}
              className="absolute -right-3 -top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white text-gray-800 shadow-lg hover:bg-gray-100"
            >
              ✕
            </button>

            <img
              src={image}
              alt={name || "Avatar Preview"}
              className="max-h-[85vh] max-w-[85vw] rounded-xl object-contain bg-white shadow-2xl"
            />

            {name && (
              <p className="mt-3 text-center text-sm font-medium text-white">
                {name}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}

const STYLES = {
  success: "bg-green-50 text-green-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-red-50 text-red-700",
  neutral: "bg-blue-50 text-blue-500",
  primary: "bg-white text-primary",
};

const DOT_STYLES = {
  success: "bg-green-600",
  warning: "bg-amber-600",
  danger: "bg-red-600",
  neutral: "bg-blue-400",
  primary: "bg-primary",
};

const BADGE_STATUS = {
  1: "Pending Application",
  2: "Pre PD",
  3: "PD",
  4: "New Leads",
  5: "Credit Analysis",
  6: "Telecalling / Bookings",
  7: "Disbursement",
  8: "Active",
};

export const convertFileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.readAsDataURL(file);

    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

export const downloadBase64File = (
  base64,
  fileName = "download.zip",
  mimeType = "application/zip",
) => {
  try {
    if (!base64) {
      throw new Error("Base64 data is empty");
    }

    const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, "");

    const byteCharacters = atob(cleanBase64);
    const byteNumbers = new Uint8Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const blob = new Blob([byteNumbers], { type: mimeType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    console.error("File download failed:", error);
  }
};

export const showValidationError = (error, formik = null, field = null) => {
  const errors = error.response?.data?.errors;
  if (errors) {
    Object.values(errors)
      .flat()
      .forEach((message) => {
        formik ? formik.setFieldError(field, message) : toast.error(message);
      });
  } else {
    const err =
      error.message || "Something went wrong while verifying account number";
    formik ? formik.setFieldError(field, err) : toast.error(err);
  }
};

export function StatusBadge({
  label,
  variant = "neutral",
  dot = true,
  app_status = 0,
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium bg-white text-blue-700 || STYLES.neutral}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_STYLES[variant] || DOT_STYLES.neutral}`}
        />
      )}
      {BADGE_STATUS?.[app_status]}
    </span>
  );
}

export const mask = (value) => {
  if (!value) return "";
  return "X".repeat(value?.length - 4) + value?.slice(-4);
};

export function formatDate(value) {
  if (!value) return "-";

  const [datePart] = value.split(" ");
  const [day, month, year] = datePart.split("-");

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  );

  if (isNaN(date.getTime())) return "-";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
  

export const LeadStatusBadge = ({ status }) => (
  <span
    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap bg-primary-100 text-primary-600`}
  >
    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
    {status}
  </span>
);

export function formatDateStr(value) {
  const date = new Date(value);
  if (Number.isNaN(date)) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}


export const formatINR = (n) =>
  `₹${(Number(n) || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

  export function formatNumber(num) {
  if (num === null || num === undefined || isNaN(num)) return "";
  const n = Number(num);
  const abs = Math.abs(n);

  if (abs >= 1e7) return (n / 1e7).toFixed(2).replace(/\.00$/, "") + "Cr";
  if (abs >= 1e5) return (n / 1e5).toFixed(2).replace(/\.00$/, "") + "L";
  if (abs >= 1e3) return (n / 1e3).toFixed(2).replace(/\.00$/, "") + "K";
  return String(n);
}

// export const downloadExcelWithUrl = async (filePath, fileName) => {
//   const extention = filePath.split(".").at(-1)
//   const response = await axios.get(filePath, {
//     responseType: 'blob', 
//   });

//   const url = window.URL.createObjectURL(new Blob([response.data]));
//   const link = document.createElement('a');
//   link.href = url;
//   link.setAttribute('download', `${fileName}.${extention || "xlsx"}`);
//   document.body.appendChild(link);
//   link.click();
  
//   link.remove();
//   window.URL.revokeObjectURL(url);
// };

export const downloadExcelWithUrl = (filePath, fileName) => {
  const rawUrl = filePath

  const link = document.createElement("a");
  link.href = encodeURI(rawUrl);
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
};


