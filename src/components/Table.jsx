import React, { useEffect, useMemo, useRef, useState } from "react";
import DataTable from "react-data-table-component";
import { FiSearch, FiFilter, FiDownload } from "react-icons/fi";
import { toast } from "react-toastify";

const Table = ({
  columns,
  data,
  handleFilterBtn,
  searchText,
  onSearchChange,
  serverSideSearch = false,
  debounceDelay = 500,
  ...props
}) => {
  const [localSearch, setLocalSearch] = useState(searchText);
  const [hoverTooltip, setHoverTooltip] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);

  // Keep local search synced with parent
  useEffect(() => {
    setLocalSearch(searchText);
  }, [searchText]);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange?.(localSearch);
    }, debounceDelay);

    return () => clearTimeout(timer);
  }, [localSearch, debounceDelay, onSearchChange]);

  // =========================================================
  // LOCAL FILTER
  // =========================================================
  const filteredData = useMemo(() => {
    // If parent/API is handling search,
    // don't filter data locally.
    if (serverSideSearch) {
      return data;
    }

    // No search
    if (!localSearch?.trim()) {
      return data;
    }

    const search = localSearch.toLowerCase().trim();

    return data.filter((item) =>
      Object.values(item || {}).some((value) => {
        if (value === null || value === undefined) {
          return false;
        }

        // Don't search objects/functions
        if (typeof value === "object") {
          return false;
        }

        return String(value).toLowerCase().includes(search);
      }),
    );
  }, [data, localSearch, serverSideSearch]);

  const getRowTooltip = (row) => {
    return Object.entries(row || {}).filter(
      ([key, value]) =>
        value !== null &&
        value !== undefined &&
        typeof value !== "function" &&
        String(value).trim() !== "",
    );
  };

  const tooltipTimer = useRef(null);

  const handleRowEnter = (e, row) => {
    let urlStack = ["master", "admin"];
    const url = window.location.pathname?.split("/")?.[1];

    if (!urlStack.includes(url)) return;

    clearTimeout(tooltipTimer.current);
    setHoveredRow(row);
    setHoverTooltip(null);

    const x = e.clientX;
    const y = e.clientY;

    tooltipTimer.current = setTimeout(() => {
      setHoverTooltip({ row, x, y });
    }, 1500);
  };

  const handleRowMove = (e) => {
    setHoverTooltip((prev) =>
      prev ? { ...prev, x: e.clientX, y: e.clientY } : prev,
    );
  };

  const handleRowLeave = () => {
    clearTimeout(tooltipTimer.current);
    setHoveredRow(null);

    tooltipTimer.current = setTimeout(() => {
      setHoverTooltip(null);
    }, 500);
  };

  const tooltipColumns = useMemo(
    () =>
      columns.map((column) => {
        const originalCell = column.cell;

        return {
          ...column,

          cell: (row, rowIndex, columnData, id) => (
            <div
              // className="w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"
              className="inline-block max-w-full min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"
              onMouseMove={handleRowMove}
            >
              {originalCell
                ? originalCell(row, rowIndex, columnData, id)
                : column.format
                  ? column.format(row, rowIndex)
                  : column.selector
                    ? column.selector(row)
                    : null}
            </div>
          ),
        };
      }),
    [columns],
  );

  const customStyles = {
    table: {
      style: {
        backgroundColor: "#FFFFFF",
        minWidth: "max-content",
      },
    },

    tableWrapper: {
      style: {
        display: "block",
        width: "100%",
        overflowX: "auto",
        overflowY: "hidden",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      },
    },

    headRow: {
      style: {
        minHeight: "40px",
        height: "40px",
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #E2E8F0",
      },
    },

    headCells: {
      style: {
        fontSize: "13px",
        fontWeight: "500",
        color: "#4F6B8F",
        paddingLeft: "20px",
        paddingRight: "20px",
        whiteSpace: "nowrap",
        width: "max-content",
        minWidth: "max-content",
      },
    },

    rows: {
      style: {
        minHeight: "40px",
        height: "40px",
        fontSize: "12px",
        fontWeight: "400",
        color: "#183B63",
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #E2E8F0",
        transition: "background-color 150ms ease, box-shadow 150ms ease",
        cursor: "pointer",
      },

      highlightOnHoverStyle: {
        backgroundColor: "#E8F1FA",
        boxShadow: "inset 4px 0 0 #3368A0",
        cursor: "default",
      },
    },

    cells: {
      style: {
        paddingLeft: "20px",
        paddingRight: "20px",
        whiteSpace: "nowrap",
        width: "max-content",
        minWidth: "max-content",
      },
    },

    pagination: {
      style: {
        minHeight: "48px",
        height: "48px",
        paddingLeft: "16px",
        paddingRight: "16px",
        borderTop: "0",
        backgroundColor: "#FFFFFF",
        fontSize: "13px",
        color: "#53625D",
      },
    },

    noData: {
      style: {
        minHeight: "120px",
        fontSize: "14px",
        color: "#8A9791",
        backgroundColor: "#FFFFFF",
      },
    },

    progress: {
      style: {
        minHeight: "120px",
      },
    },
  };

  return (
    <div className="m-2 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 md:flex-row md:items-center md:justify-between">
        {/* Search */}
        <div className="relative w-full md:max-w-sm">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

          <input
            value={localSearch}
            onChange={(e) => setLocalSearch?.(e?.target?.value)}
            type="text"
            placeholder="Search..."
            className="w-full rounded-md border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm text-slate-700 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleFilterBtn}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
          >
            <FiFilter size={16} />
          </button>

          <button
            onClick={() =>
              toast.info("Export functionality is in under developement!")
            }
            className="flex cursor-pointer items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-primary/80"
          >
            <FiDownload size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Enhanced Table */}

      <DataTable
        // columns={columns} // COMENTED
        columns={tooltipColumns} // ADDED FOR TOOLTIP
        data={filteredData}
        customStyles={customStyles}
        striped={false}
        responsive
        pagination
        {...props}
        highlightOnHover
        pointerOnHover={false}
        onRowMouseEnter={(row, event) => {
          props.onRowMouseEnter?.(row, event);
          handleRowEnter(event, row);
        }}
        onRowMouseLeave={(row, event) => {
          props.onRowMouseLeave?.(row, event);
          handleRowLeave();
        }}
        conditionalRowStyles={[
          ...(props.conditionalRowStyles || []),
          {
            when: (row) => row === hoveredRow,
            style: {
              backgroundColor: "#E8F1FA",
              // boxShadow: "inset 4px 0 0 #3368A0",
              transition: "background-color 150ms ease",
            },
          },
        ]}
      />

      {hoverTooltip && (
        <div
          className="fixed z-[9999] w-80 max-h-90 overflow-y-auto no-scrollbar rounded-lg border border-slate-200 bg-white p-3 shadow-xl pointer-events-auto"
          style={{
            left: Math.min(hoverTooltip.x + 15, window.innerWidth - 340),
            top: Math.min(hoverTooltip.y + 15, window.innerHeight - 300),
          }}
          onMouseEnter={() => clearTimeout(tooltipTimer.current)}
          onMouseLeave={handleRowLeave}
        >
          <p className="text-xs font-bold text-slate-800 border-b border-slate-200 pb-2 mb-2">
            Row Details
          </p>

          <div className="space-y-2">
            {getRowTooltip(hoverTooltip.row).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-3 text-xs">
                <span className="font-medium text-slate-500 capitalize">
                  {key.replace(/_/g, " ")}
                </span>

                <span className="text-slate-800 text-right break-all truncate">
                  {typeof value === "object"
                    ? JSON.stringify(value)
                    : String(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
