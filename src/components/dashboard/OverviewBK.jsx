import React, { useEffect, useState } from "react";
import { COLORS, STATUS_RAMP, fmtCr } from "./utils";
import { formatNumber, InsightCard, KpiCard, Panel } from "./Helper";
import Chart from "./Chart";
import {
  Overview_DescriptionAPI,
  Overview_MainAPI,
  PortfolioHealth_NPAbySectorAPI,
} from "../../api/dashboard";
import { toast } from "react-toastify";
import SkeletonLoader from "../utils/SkeletonLoader";
import LoanStatusPiechart from "./overview/LoanStatusPiechart";
import DisbursmentBarchart from "./overview/DisbursmentBarchart";
import LoanSizeBarchart from "./overview/LoanSizeChart";
import LoanVolumeBarchart from "./overview/LoanVolumeBarchart";
import DisbursmentBarchartBK from "./overview/DisbursmentBarchartBK";

const OverviewBK = ({
  selectedProductsName,
  dateData,
  kpiData,
  filteredMonthlyData,
}) => {
  const [mainData, setMainData] = useState({});
  const [totalLoans, setTotalLoans] = useState("");
  const [overViewDescription, setOverViewDescription] = useState({});

  const [isLoading, setIsLoading] = useState({
    loading1: false,
    loading2: false,
  });

  const fetchOverview_Main = async () => {
    setIsLoading((prev) => ({ ...prev, loading1: true }));
    try {
      const req = {
        from_date: dateData?.from_date,
        to_date: dateData?.to_date,
        product_code: selectedProductsName,
      };
      const response = await Overview_MainAPI(req);
      if (response.status) {
        setMainData(response.data);
      } else {
        // console.info(response.message || "Something went wrong!");
        console.log(response?.message + " error in overview main api");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading((prev) => ({ ...prev, loading1: false }));
    }
  };

  const fetchOverview_Description = async () => {
    setIsLoading((prev) => ({ ...prev, loading2: true }));
    try {
      const req = {
        from_date: dateData?.from_date,
        to_date: dateData?.to_date,
        product_code: selectedProductsName,
      };
      const response = await Overview_DescriptionAPI(req);
      if (response.status) {
        setOverViewDescription(response.data);
      } else {
        // console.info(response.message || "Something went wrong!");
        console.log(response?.message + " error in overview description api");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading((prev) => ({ ...prev, loading2: false }));
    }
  };

  const fetchPortfolioHealthNPAbySector = async () => {
    setIsLoading((prev) => ({ ...prev, loading6: true }));
    try {
      const req = {
        from_date: dateData?.from_date,
        to_date: dateData?.to_date,
        product_code: selectedProductsName,
      };
      const response = await PortfolioHealth_NPAbySectorAPI(req);
      if (response.status) {
        setsectorNPA(response.data);
      } else {
        // console.info(response.message || "Something went wrong!");
        console.log(
          response?.message + " error in PortfolioHealth_NPAbySectorAPI",
        );
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading((prev) => ({ ...prev, loading6: false }));
    }
  };

  useEffect(() => {
    fetchOverview_Main();
    fetchOverview_Description();
  }, [selectedProductsName, dateData.from_date, dateData.to_date]);

  return (
    <div className="space-y-5">
      {/* KPI strip */}
      {/* {!isLoading?.loading1 ? ( */}
      {/* KPI Cards */}
      {kpiData ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3">
          <KpiCard
            label="Total Loans"
            value={kpiData?.totalLoans?.toLocaleString("en-IN") || "0"}
            sub="Selected months"
            type={1}
          />

          <KpiCard
            label="Total Disbursed"
            value={`₹${kpiData?.totalDisbursed?.toFixed(2) || "0.00"} Cr`}
            sub="Total disbursement"
            type={6}
          />

          <KpiCard
            label="Total Collected"
            value={`₹${kpiData?.totalCollected?.toFixed(2) || "0.00"} Cr`}
            sub="Total collection"
            type={5}
          />

          <KpiCard
            label="Total POS"
            value={`₹${kpiData?.totalPOS?.toFixed(2) || "0.00"} Cr`}
            sub="Total POS Amount"
            type={3}
          />

          <div
            className="bg-white border border-[#DCE1E6] pl-3.5 pr-3 py-3 min-w-0"
            style={{ borderLeft: `3px solid #96690F` }}
          >
            <div className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#8B98A6] truncate">
              {"STATES"}
            </div>
            <div
              className="mt-1.5 text-[14px] font-semibold text-[#16202B] leading-none tabular-nums truncate"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {"28 STATES" || 0}
            </div>
            <div
              className="mt-1.5 text-[14px] font-semibold text-[#16202B] leading-none tabular-nums truncate"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {"8 UNION TERRITORIES" || 0}
            </div>

            <div className="mt-1.5 text-[11px] text-[#8B98A6] truncate">
              {"Total 36 States covered"}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-10 text-[#8B98A6] text-sm">Loading…</div>
      )}

      {/* Insights */}
      {/* {!isLoading?.loading2 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <InsightCard
            type="success"
            title="Strong Repayment Base"
            body={overViewDescription?.strong_repayment_base || "N/A"}
          />
          <InsightCard
            type="warn"
            title={`NPA Concentration in ${overViewDescription?.top_npa_sector}`}
            body={overViewDescription?.npa_concentration || "N/A"}
          />
          <InsightCard
            type="danger"
            title="High Pending & Foreclosure Volume"
            body={
              overViewDescription?.high_pending_and_foreclosure_volume || "N/A"
            }
          />
          <InsightCard
            type="info"
            title="Portfolio Scaling Rapidly"
            body={overViewDescription?.portfolio_scaling_rapidly || "N/A"}
          />
        </div>
      ) : (
        <div className="text-center py-10 text-[#8B98A6] text-sm">Loading…</div>
      )} */}

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* <LoanStatusPiechart setTotalLoans={setTotalLoans} dateData={dateData} selectedProductsName={selectedProductsName} /> */}
        <DisbursmentBarchartBK
          filteredMonthlyData={filteredMonthlyData}
          dateData={dateData}
          selectedProductsName={selectedProductsName}
        />
        <LoanSizeBarchart
          dateData={dateData}
          selectedProductsName={selectedProductsName}
        />
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* <LoanSizeBarchart dateData={dateData} selectedProductsName={selectedProductsName} /> */}
        <LoanVolumeBarchart
          dateData={dateData}
          selectedProductsName={selectedProductsName}
        />
      </div>
    </div>
  );
};

export default OverviewBK;
