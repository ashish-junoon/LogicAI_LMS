import { useFormik } from "formik";
import * as Yup from "yup";
import { RiFileExcel2Line, RiDownloadLine } from "react-icons/ri";
import SelectInput from "../../components/fields/SelectInput";
import DateInput from "../../components/fields/DateInput";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { GetImportedData } from "../../api/reports";
import Loader from "../../components/utils/Loader";

// const productOptions = [
//   { label: "PaisaUdhar", value: "PU" },
//   { label: "EarlyWages", value: "EW" },
//   { label: "Insta Paise", value: "IP" },
//   { label: "Refyne", value: "RF" },
// ];

const productOptions = [
  // { label: "PaisaUdhar", value: "Paisa Udhar" },
  // { label: "EarlyWages", value: "EarlyWages" },
  // { label: "Instapaise", value: "Insta Paisa" },
  // { label: "STPL", value: "Paisa Udhar" },
  // { label: "STPL", value: "Insta Paisa" },
  { label: "STPL", value: "STPL" },
  { label: "SOD", value: "SOD" },
  { label: "SME", value: "SME" },
  // { label: "Refyne", value: "REFYNE" },
  // { label: "SOD", value: "RFT" },
  // { label: "Salary Care", value: "RFR" },
  // { label: "MSME", value: "MSME" },
  // { label: "SME", value: "SME" },
  // { label: "JLG", value: "JLG" },
];

// const validationSchema = Yup.object({
//   product: Yup.string().required("Please select a product"),
//   startDate: Yup.date()
//     .required("Start date is required")
//     .typeError("Invalid start date"),
//   endDate: Yup.date()
//     .required("End date is required")
//     .typeError("Invalid end date")
//     .min(Yup.ref("startDate"), "End date must be after start date"),
// });

const validationSchema = Yup.object({
  product: Yup.string().required("Please select a product"),

  startDate: Yup.date()
    .required("Start date is required")
    .typeError("Invalid start date"),

  // endDate: Yup.date()
  //   .required("End date is required")
  //   .typeError("Invalid end date")
  //   .min(Yup.ref("startDate"), "End date must be after start date")
  //   .test(
  //     "max-1-month",
  //     "Please select single month",
  //     function (endDate) {
  //       const { startDate } = this.parent;

  //       if (!startDate || !endDate) return true;

  //       const start = new Date(startDate);
  //       const end = new Date(endDate);

  //       return (
  //         end >= start &&
  //         start.getMonth() === end.getMonth() &&
  //         start.getFullYear() === end.getFullYear()
  //       );
  //     }
    // ),
});

const CollectionImport = () => {
  const formik = useFormik({
    initialValues: {
      product: "",
      startDate: "2026-01",
      endDate: "2026-12",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        if (values.product === "SME") {


          const month = values.startDate?.split("-")[1];
          if (month == '01' || month == '02' || month == '03' || month == '04' || month == '05' || month == '06' || month == '07' || month == '08') {
            toast.error("Problem while syncing records from the old repository");
            return;
          }

          const fileNames = {
            "11": "Nov.csv",
            "12": "Dec.csv",
          };

          const fileName = fileNames[month];

          if (!fileName) {
            toast.error("CSV available only for November and December");
            return;
          }

          const fileUrl = `${import.meta.env.BASE_URL}uploads/Collection/SME/${fileName}`;
          await new Promise((resolve) => setTimeout(resolve, 5000));
          const response = await fetch(fileUrl);

          if (!response.ok) {
            toast.error(`${fileName} not found`);
            return;
          }

          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);

          const link = document.createElement("a");
          link.href = url;
          link.download = `SME_Collection${fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")}.csv`;

          document.body.appendChild(link);
          link.click();
          link.remove();

          window.URL.revokeObjectURL(url);

          toast.success(`${"SME_Collection" + fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")} downloaded successfully`);
          return;
        }

        if (values.product === "SOD") {

          const month = values.startDate?.split("-")[1];
          if (month == '01' || month == '02' || month == '03' || month == '04' || month == '05' || month == '06' || month == '07' || month == '08') {
            toast.error("Problem while syncing records from the old repository");
            return;
          }

          const fileNames = {
            "01": "Jan.csv",
            "02": "Feb.csv",
            "03": "Mar.csv",
            "04": "Apr.csv",
            "05": "May.csv",
            "06": "Jun.csv",
            "07": "Jul.csv",
            "08": "Aug.csv",
            "09": "Sep.csv",
            "10": "Oct.csv",
            "11": "Nov.csv",
            "12": "Dec.csv",
          };

          const fileName = fileNames[month];

          if (!fileName) {
            toast.error("CSV available only for November and December");
            return;
          }

          const fileUrl = `${import.meta.env.BASE_URL}uploads/Collection/SOD/${fileName}`;
          await new Promise((resolve) => setTimeout(resolve, 5000));
          const response = await fetch(fileUrl);

          if (!response.ok) {
            toast.error(`${fileName} not found`);
            return;
          }

          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);

          const link = document.createElement("a");
          link.href = url;
            link.download = `SOD_Collection${fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")}.csv`;


          document.body.appendChild(link);
          link.click();
          link.remove();

          window.URL.revokeObjectURL(url);

          toast.success(`${"SOD_Collection" + fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")} downloaded successfully`);
          return;
        }

        if (values.product === "STPL") {

          const month = values.startDate?.split("-")[1];
          if (month == '01' || month == '02' || month == '03' || month == '04' || month == '05' || month == '06' || month == '07' || month == '08') {
            toast.error("Problem while syncing records from the old repository");
            return;
          }

          const fileNames = {
            "01": "Jan.csv",
            "02": "Feb.csv",
            "03": "Mar.csv",
            "04": "Apr.csv",
            "05": "May.csv",
            "06": "Jun.csv",
            "07": "Jul.csv",
            "08": "Aug.csv",
            "09": "Sep.csv",
            "10": "Oct.csv",
            "11": "Nov.csv",
            "12": "Dec.csv",
          };

          const fileName = fileNames[month];

          if (!fileName) {
            toast.error("CSV available only for November and December");
            return;
          }

          const fileUrl = `${import.meta.env.BASE_URL}uploads/Collection/STPL/${fileName}`;
          await new Promise((resolve) => setTimeout(resolve, 5000));
          const response = await fetch(fileUrl);

          if (!response.ok) {
            toast.error(`${fileName} not found`);
            return;
          }

          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);

          const link = document.createElement("a");
          link.href = url;
            link.download = `STPL_Collection${fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")}.csv`;


          document.body.appendChild(link);
          link.click();
          link.remove();

          window.URL.revokeObjectURL(url);

          toast.success(`${"STPL_Collection" + fileName.replace(/\.csv$/i, "")}_${new Date().toLocaleString("sv-SE").replace(" ", "_").replace(/:/g, "-")} downloaded successfully`);
          return;
        }

        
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
              Export Collection Report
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
              label="Start Date"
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
              type={"month"}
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

export default CollectionImport;
