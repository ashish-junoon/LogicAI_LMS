import { useFormik } from "formik";
import * as Yup from "yup";
import { RiFileExcel2Line, RiDownloadLine } from "react-icons/ri";
import SelectInput from "../../components/fields/SelectInput";
import DateInput from "../../components/fields/DateInput";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { GetExcelUrl, GetImportedData } from "../../api/reports";
import Loader from "../../components/utils/Loader";
import { downloadExcelWithUrl } from "../../components/utils/common";
import { useState } from "react";

const productOptions = [
  { label: "STPL", value: "STPL" },
  { label: "SOD", value: "SOD" },
  { label: "SME", value: "SME" },
];

const validationSchema = Yup.object({
  product: Yup.string().required("Please select a product"),

  startDate: Yup.date()
    .required("Start date is required")
    .typeError("Invalid start date"),
});

// downloadExcelWithUrl(filePath, fileName)

const DumpExport = () => {
  const [excelData, setExcelData] = useState(null);

  const formik = useFormik({
    initialValues: {
      product: "",
      startDate: "2026-01",
      // endDate: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      const monthName = new Date(values.startDate)
        .toLocaleString("default", { month: "short" })
        ?.toUpperCase();
      const [year, month] = values.startDate?.split("-");

      try {
        const startTime = performance.now();

        const payload = {
          product_name: values.product,
          month_name: monthName,
          year_name: year,
        };

        const response = await GetExcelUrl(payload);

        const elapsedTime = performance.now() - startTime;
        const remainingTime = Math.max(0, 5000 - elapsedTime);

        if (remainingTime > 0) {
          await new Promise((resolve) => setTimeout(resolve, remainingTime));
        }

        if (response.status) {
          setExcelData(response.data);
        } else {
          toast.info(response.message || "No data found!");
        }
      } catch (error) {
        console.error("Export failed:", error);
        toast.error("Failed to download Excel report");
      }
    },
  });

  return (
    <div>
      {formik.isSubmitting && <Loader text="Fetching Report..." />}
      <div className="mb-5">
        <h1 className="text-md font-semibold text-gray-800">
          All Products Report
        </h1>
        <p className="text-sm text-gray-500">
          Select a product and date range to download the Excel report.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
        {!excelData && (
          <div className="flex items-center gap-3 mb-5">
            <div className="h-11 w-11 rounded-lg bg-primary-50 flex items-center justify-center">
              <RiFileExcel2Line className="text-primary-600 text-2xl" />
            </div>

            <div>
              <h2 className="text-base font-semibold text-gray-800">
                Export Excel Report
              </h2>
              <p className="text-sm text-gray-500">
                Select product and date range to download report.
              </p>
            </div>
          </div>
        )}

        {excelData ? (
          <div className="border border-gray-200 rounded-xl bg-gray-50/70 p-6 sm:p-8">
            <div className="max-w-md mx-auto text-center">
              <div className="mx-auto h-16 w-16 rounded-2xl bg-primary-50 border border-primary-100 flex items-center justify-center">
                <RiFileExcel2Line className="text-primary-600 text-3xl" />
              </div>

              <h3 className="mt-4 text-lg font-semibold text-gray-800">
                Ready to Export Your Report?
              </h3>

              <p className="mt-2 text-sm text-gray-500 leading-relaxed">
                Your Excel report is ready. Download the file or reset the
                selection to export another report.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setExcelData(null);
                    formik.resetForm();
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <RiDownloadLine size={17} className="rotate-180" />
                  Reset
                </button>

                <button
                  type="button"
                  onClick={() => {
                    window.open(
                      excelData?.file_url,
                      "_blank",
                      "noopener,noreferrer",
                    );

                    toast.success("File download started");
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  <RiDownloadLine size={18} />
                  Download Excel
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={formik.handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <SelectInput
                label="Select Product"
                placeholder="Select Product"
                name="product"
                options={productOptions}
                value={formik.values.product}
                onChange={(option) =>
                  formik.setFieldValue(
                    "product",
                    option?.value ?? option?.target?.value ?? "",
                  )
                }
                onBlur={() => formik.setFieldTouched("product", true)}
                error={formik.touched.product && formik.errors.product}
                required
              />

              <DateInput
                label="Report Month"
                placeholder={"YYYY-MM"}
                type={"month"}
                name="startDate"
                value={formik.values.startDate}
                onChange={(value) =>
                  formik.setFieldValue(
                    "startDate",
                    value?.target?.value ?? value,
                  )
                }
                max={new Date().toISOString().split("T")[0]}
                onBlur={() => formik.setFieldTouched("startDate", true)}
                error={formik.touched.startDate && formik.errors.startDate}
                required
              />
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                type="submit"
                disabled={formik.isSubmitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium disabled:opacity-50 cursor-pointer"
              >
                <RiDownloadLine size={18} />
                Export Excel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default DumpExport;
