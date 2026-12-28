import React, { useEffect, useMemo, useState } from "react";
import { RiFilter3Line } from "react-icons/ri";
import Overview from "../../components/dashboard/Overview";
import PortfolioHealth from "../../components/dashboard/PortfolioHealth";
import SectorsGeography from "../../components/dashboard/SectorsGeography";
import TeamPerformance from "../../components/dashboard/TeamPerformance";
import CustomerProfile from "../../components/dashboard/CustomerProfile";
import Collection from "../../components/dashboard/Collection";

import { Overview_MainAPI } from "../../api/dashboard";
import Icon from "../../components/utils/Icon";
import MultiCheckboxSelect from "../../components/fields/MultiCheckboxSelect";
import { toast } from "react-toastify";
import DateInput from "../../components/fields/DateInput";
import OverviewBK from "../../components/dashboard/OverviewBK";

// =========================================================
// PRODUCT OPTIONS
// =========================================================

const productOptions = [
  { label: "PaisaUdhar", value: "PU" },
  { label: "EarlyWages", value: "EW" },
  { label: "Instapaise", value: "IP" },
  // { label: "SOD", value: "RFT" },
  { label: "SOD", value: ["RFT", "RFR"] },
  // { label: "Refyne Term Loan", value: "RFT" },
  // { label: "Salary Care", value: "RFR" },
  // { label: "Refyne Retail OD", value: "RFR" },
  { label: "MSME", value: "MSME" },
  { label: "SME", value: "SME" },
  { label: "JLG", value: "JLG" },
];

const monthlyData = [
  {
    year: "2026",
    month: "Jan",
    loan: 72631,
    disbursed: 41.25,
    collected: 38.685,
    pos: 95.375,
  },
  {
    year: "2026",
    month: "Feb",
    loan: 82088,
    disbursed: 33.64,
    collected: 34.136,
    pos: 95.803,
  },
  {
    year: "2026",
    month: "Mar",
    loan: 49824,
    disbursed: 33.87,
    collected: 44.526,
    pos: 86.017,
  },
  {
    year: "2026",
    month: "Apr",
    loan: 48327,
    disbursed: 37.96,
    collected: 41.498,
    pos: 83.11,
  },
  {
    year: "2026",
    month: "May",
    loan: 50299,
    disbursed: 37.77,
    collected: 37.699,
    pos: 84.13,
  },
  {
    year: "2026",
    month: "Jun",
    loan: 49776,
    disbursed: 34.59,
    collected: 40.941,
    pos: 79.29,
  },
  {
    year: "2026",
    month: "Jul",
    loan: 114958,
    disbursed: 35.78,
    collected: 35.306,
    pos: 80.77,
  },
  {
    year: "2026",
    month: "Aug",
    loan: 116567,
    disbursed: 33.14,
    collected: 33.38,
    pos: 81.58,
  },
  {
    year: "2026",
    month: "Sep",
    loan: 104073,
    disbursed: 27.78,
    collected: 29.601,
    pos: 80.69,
  },
  {
    year: "2026",
    month: "Oct",
    loan: 89354,
    disbursed: 25.96,
    collected: 30.01,
    pos: 77.55,
  },
  {
    year: "2026",
    month: "Nov",
    loan: 82198,
    disbursed: 26.07,
    collected: 22.423,
    pos: 82.9,
  },
  {
    year: "2026",
    month: "Dec",
    loan: 79029,
    disbursed: 21.37,
    collected: 21.8294,
    pos: 83.1,
  },
];

const monthOptions = monthlyData.map((item) => ({
  label: item.month,
  value: item.month,
}));

const DashboardBK = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [mainData, setMainData] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [dateData, setDateData] = useState({ from_date: "", to_date: "" });
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(
    productOptions.map((p) => p.value),
  );

  const today = new Date().toISOString().split("T")[0];

  const allMonths = monthlyData.map((item) => item.month);

  const [selectedMonths, setSelectedMonths] = useState(allMonths);
  const [appliedMonths, setAppliedMonths] = useState(allMonths);

  const filteredMonthlyData = monthlyData.filter((item) =>
    appliedMonths.includes(item.month),
  );
  const [filteredData, setfilteredData] = useState(filteredMonthlyData);

  const kpiData = {
    totalLoans: filteredData.reduce((sum, item) => sum + item.loan, 0),
    totalDisbursed: filteredData.reduce((sum, item) => sum + item.disbursed, 0),
    totalCollected: filteredData.reduce((sum, item) => sum + item.collected, 0),
    totalPOS: filteredData.reduce((sum, item) => sum + item.pos, 0),
  };

  const formattedSelectedProducts =
    selectedProduct.length === productOptions.length
      ? "ALL"
      : selectedProduct.join(",");

  // =========================================================
  // TABS
  // =========================================================
  const tabs = [
    { id: "overview", label: "Overview", icon: "MdSpaceDashboard" },
    // { id: "portfolio", label: "Portfolio Health", icon: "MdAccountBalance" },
    // { id: "sectors", label: "Sectors & Geography", icon: "MdPublic" },
    // { id: "customers", label: "Customer Profile", icon: "users" },
    // { id: "collection", label: "Collection", icon: "book" },
  ];

  // =========================================================
  // PAGE
  // =========================================================
  const page = useMemo(() => {
    switch (activeTab) {
      case "overview":
        return (
          // <Overview
          //   mainData={mainData}
          //   dateData={dateData}
          //   selectedProductsName={formattedSelectedProducts}
          // />
          <OverviewBK
            mainData={mainData}
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
            kpiData={kpiData}
            selectedMonthsCount={selectedMonths.length}
            filteredMonthlyData={filteredData}
          />
        );
      case "portfolio":
        return (
          <PortfolioHealth
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
      case "sectors":
        return (
          <SectorsGeography
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
      case "team":
        return (
          <TeamPerformance
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
      case "customers":
        return (
          <CustomerProfile
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
      case "collection":
        return (
          <Collection
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
      default:
        return (
          <Overview
            mainData={mainData}
            dateData={dateData}
            selectedProductsName={formattedSelectedProducts}
          />
        );
    }
  }, [
    activeTab,
    mainData,
    formattedSelectedProducts,
    dateData.from_date,
    dateData.to_date,
    kpiData,
    appliedMonths.length,
    filteredData.length,
    filteredData,
    filteredMonthlyData,
    filteredMonthlyData.length,
  ]);

  // =========================================================
  // API
  // =========================================================

  const fetchOverview_Main = async () => {
    try {
      const req = {
        from_date: "",
        to_date: "",
        product_code: formattedSelectedProducts,
      };
      const response = await Overview_MainAPI(req);
      if (response.status) {
        setMainData(response.data);
      }
    } catch (error) {
      console.error("Dashboard API Error:", error);
    }
  };

  useEffect(() => {
    fetchOverview_Main();
  }, [formattedSelectedProducts]);

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div className="min-h-screen bg-[#EEF1F3] text-[#16202B] font-sans">
      {/* =====================================================
          TOP HEADER
      ====================================================== */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#DCE1E6]">
        <div className="flex min-h-[64px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Title */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-primary">
              <Icon name="MdSpaceDashboard" size={17} color="#3368A0" />
            </div>
            <div className="min-w-0 leading-tight">
              <h1 className="truncate text-[15px] font-semibold text-[#16202B]">
                LMS Ledger
              </h1>
              <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-[#8B98A6] truncate">
                Loan Management System
              </p>
            </div>
          </div>

          {/* Ticker */}
          <div className="flex shrink-0 items-center gap-4 sm:gap-6">
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-[9.5px] uppercase tracking-[0.1em] text-[#8B98A6]">
                Loans
              </span>
              <span
                className="text-[13px] font-semibold text-[#16202B] tabular-nums"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {/* {mainData?.total_loans?.toLocaleString() || 0} */}
                {kpiData?.totalLoans?.toLocaleString() || 0}
              </span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-[#DCE1E6]" />
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] uppercase tracking-[0.1em] text-[#8B98A6]">
                Disbursed
              </span>
              <span
                className="text-[13px] font-semibold text-[#96690F] tabular-nums"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {/* ₹
                {mainData?.total_disbursed
                  ? Math.floor(
                      mainData.total_disbursed / 10000000,
                    ).toLocaleString()
                  : 0} */}
                ₹
                {kpiData?.totalDisbursed
                  ? Math.floor(kpiData.totalDisbursed).toLocaleString()
                  : 0}
                <span className="ml-0.5 text-[10px] font-medium">Cr</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================
          NAVIGATION / FILTER BAR
      ====================================================== */}
      <div className="sticky top-[64px] z-10 bg-[#EEF1F3]/95 backdrop-blur-sm border-b border-[#DCE1E6]">
        <div className="flex items-center gap-4 px-4 sm:px-6 py-0">
          {/* Tabs */}
          <div className="min-w-0 flex-1 overflow-x-auto no-scrollbar">
            <div className="flex min-w-max items-center gap-1">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={[
                      "flex items-center gap-1.5 whitespace-nowrap px-3.5 py-3 text-[13px] font-medium border-b-2 -mb-px cursor-pointer transition-colors",
                      isActive
                        ? "border-[#3368A0] text-[#16202B]"
                        : "border-transparent text-[#8B98A6] hover:text-[#16202B]",
                    ].join(" ")}
                  >
                    <Icon
                      name={tab.icon}
                      size={15}
                      color={isActive ? "#3368A0" : "#8B98A6"}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter Button */}
          <div className="relative shrink-0 py-2">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className="flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition cursor-pointer"
            >
              <RiFilter3Line size={18} />
              <span className="text-sm font-medium">Filters</span>
            </button>

            {/* Filter Popup */}
            {showFilters && (
              <>
                <div
                  className="fixed inset-0 z-20"
                  onClick={() => setShowFilters(false)}
                />

                <div className="absolute right-0 top-full mt-2 z-30 w-[300px] sm:w-[340px] bg-white rounded-xl border border-gray-200 shadow-xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-800">
                      Filter Dashboard
                    </h3>

                    <button
                      type="button"
                      onClick={() => setShowFilters(false)}
                      className="text-gray-400 hover:text-gray-700 text-lg cursor-pointer"
                    >
                      ×
                    </button>
                  </div>

                  <div className="space-y-4">
                    <MultiCheckboxSelect
                      label="Select Months"
                      name="months"
                      id="months"
                      placeholder="Select Months"
                      options={monthOptions}
                      value={selectedMonths}
                      onChange={(e) => {
                        setSelectedMonths(e.target.value);
                      }}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedMonths(allMonths);
                        setAppliedMonths(allMonths);
                        setfilteredData(monthlyData);
                      }}
                      className="text-sm font-medium text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Reset
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if(selectedMonths == 0){
                            return toast.info("Please select atleast one month!")
                        }
                        const updatedData = monthlyData.filter((item) =>
                          selectedMonths.includes(item.month),
                        );

                        setAppliedMonths(selectedMonths);
                        setfilteredData(updatedData);
                        setShowFilters(false);
                      }}
                      className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* =====================================================
          CONTENT
      ====================================================== */}
      <main className="mx-auto w-full max-w-[1600px] px-3 sm:px-5 lg:px-6 py-5">
        {page}
      </main>
    </div>
  );
};

export default DashboardBK;
