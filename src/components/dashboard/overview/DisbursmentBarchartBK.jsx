import React, { memo } from "react";
import Chart from "../Chart";
import { Panel } from "../Helper";
import { COLORS, fmtCr } from "../utils";

const DisbursmentBarchartBK = memo(({ filteredMonthlyData = [] }) => {
    console.log(filteredMonthlyData);
    
    const monthlyData = {
        labels: filteredMonthlyData.map(
            (m) => `${m?.month} ${m?.year}`
        ),
        datasets: [
            {
                label: "Amount",
                data: filteredMonthlyData.map(
                    (m) => m?.disbursed || 0
                ),
                backgroundColor: "rgba(47,111,166,0.85)",
                borderColor: COLORS.settled,
                borderWidth: 1,
                borderRadius: 2,
            },
        ],
    };

    return (
        <Panel
            title="Monthly Disbursements"
            sub="Loan volume over time (₹)"
        >
            <div className="relative max-h-65">
                <Chart
                    type="bar"
                    data={monthlyData}
                    options={{
                        scales: {
                            y: {
                                ticks: {
                                    callback: (v) => fmtCr(v),
                                },
                                grid: {
                                    color: "#E8EBEE",
                                },
                            },
                            x: {
                                grid: {
                                    display: false,
                                },
                            },
                        },
                    }}
                />
            </div>
        </Panel>
    );
});

export default DisbursmentBarchartBK;