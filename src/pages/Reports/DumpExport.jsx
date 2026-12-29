import { useFormik } from "formik";
import * as Yup from "yup";
import { RiFileExcel2Line, RiDownloadLine } from "react-icons/ri";
import SelectInput from "../../components/fields/SelectInput";
import DateInput from "../../components/fields/DateInput";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { GetImportedData } from "../../api/reports";
import Loader from "../../components/utils/Loader";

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
  const formik = useFormik({
    initialValues: {
      product: "",
      startDate: "2026-01",
      endDate: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        const payload = {
          product_name: values.product,
          from_date: values.startDate,
          to_date: values.endDate,
          page_number: 0,
          page_size: 0,
        };

        let excelData = [];

        if (values.product === "STPL") {
          const [p1, p2, p3] = await Promise.all([
            GetImportedData({ ...payload, product_name: "Paisa Udhar" }),
            GetImportedData({ ...payload, product_name: "EarlyWages" }),
            GetImportedData({ ...payload, product_name: "Insta Paisa" }),
          ]);

          excelData = [
            ...(p1?.data || []),
            ...(p2?.data || []),
            ...(p3?.data || []),
          ];
        } else {
          const response = await GetImportedData(payload);
          excelData = response?.data || [];
        }

        if (!excelData.length) {
          toast.info("No data available to export");
          return;
        }

        const worksheet = XLSX.utils.json_to_sheet(excelData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, "Report");

        XLSX.writeFile(
          workbook,
          `${values.product}_Report_${values.startDate}_${values.endDate}.xlsx`,
        );

        toast.success("Excel report downloaded successfully");
      } catch (error) {
        console.error("Export failed:", error);
        toast.error("Failed to download Excel report");
      }
    },
  });

  return (
    <div>
      {formik.isSubmitting && <Loader text="Exporting Report..." />}
      <div className="mb-5">
        <h1 className="text-md font-semibold text-gray-800">
          All Products Report
        </h1>
        <p className="text-sm text-gray-500">
          Select a product and date range to download the Excel report.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5">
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
                formik.setFieldValue("startDate", value?.target?.value ?? value)
              }
              max={new Date().toISOString().split("T")[0]}
              onBlur={() => formik.setFieldTouched("startDate", true)}
              error={formik.touched.startDate && formik.errors.startDate}
              required
            />

            {/* <DateInput
              label="End Date"
              name="endDate"
              // type={"month"}
              value={formik.values.endDate}
              onChange={(value) =>
                formik.setFieldValue("endDate", value?.target?.value ?? value)
              }
              max={new Date().toISOString().split("T")[0]}
              onBlur={() => formik.setFieldTouched("endDate", true)}
              error={formik.touched.endDate && formik.errors.endDate}
              min={formik.values.startDate}
              required
            /> */}
          </div>

          <div className="flex justify-end mt-6">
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
      </div>
    </div>
  );
};

export default DumpExport;
