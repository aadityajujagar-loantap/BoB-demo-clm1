import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "../ui/PageHeader";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Download, CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

/* ✅ Dummy Logged-in User */
const currentUser = {
  id: 2,
  empId: "LT1002", // change to LT1001 for admin view
};

/* ✅ Dummy Report Data */
const dummyReports = [
  {
    id: 1,
    report_type: "Loan Accounts",
    filter_name: "All Accounts",
    status: "Completed",
    created_by: "LT1001",
    created_at: "2026-04-08 10:30",
  },
  {
    id: 2,
    report_type: "Leads Report",
    filter_name: "All Leads",
    status: "Processing",
    created_by: "LT1002",
    created_at: "2026-04-09 09:00",
  },
  {
    id: 3,
    report_type: "Service Fee Report",
    filter_name: "All Leads",
    status: "Completed",
    created_by: "LT1002",
    created_at: "2026-04-09 11:00",
  },
];

const Reports = () => {
  const [reportType, setReportType] = useState("");
  const [status, setStatus] = useState("all");
  const [date, setDate] = useState<DateRange | undefined>();
  const [tempDate, setTempDate] = useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isAllData, setIsAllData] = useState(true);

  const [reports, setReports] = useState<any[]>([]);
  const [misCurrentPage, setMisCurrentPage] = useState(1);
  const misItemsPerPage = 5;
  const [misDate, setMisDate] = useState<Date | undefined>();
  const [misTempDate, setMisTempDate] = useState<Date | undefined>();
  const [isMisDatePickerOpen, setIsMisDatePickerOpen] = useState(false);

  useEffect(() => {
    if (isDatePickerOpen) {
      setTempDate(date);
    }
  }, [isDatePickerOpen, date]);

  useEffect(() => {
    if (isMisDatePickerOpen) {
      setMisTempDate(misDate);
    }
  }, [isMisDatePickerOpen, misDate]);

  /* ✅ Simulate fetch + filter */
  useEffect(() => {
    if (currentUser.empId === "LT1001") {
      setReports(dummyReports); // admin sees all
    } else {
      setReports(
        dummyReports.filter(
          (r) => r.created_by === currentUser.empId
        )
      );
    }
  }, []);

  /* ✅ Dummy MIS Data */
  const misData = [
    { date: "2026-04-09", nbfc: "MuthootGold", id: 1 },
    { date: "2026-04-08", nbfc: "MuthootGold", id: 2 },
    { date: "2026-04-07", nbfc: "MuthootGold", id: 3 },
    { date: "2026-04-06", nbfc: "MuthootGold", id: 4 },
    { date: "2026-04-05", nbfc: "MuthootGold", id: 5 },
    { date: "2026-04-04", nbfc: "MuthootGold", id: 6 },
    { date: "2026-04-03", nbfc: "MuthootGold", id: 7 },
    { date: "2026-04-02", nbfc: "MuthootGold", id: 8 },
    { date: "2026-04-01", nbfc: "MuthootGold", id: 9 },
    { date: "2026-03-31", nbfc: "MuthootGold", id: 10 },
  ];

  /* ✅ Pagination calculations for MIS */
  const totalMisItems = misData.length;
  const totalMisPages = Math.ceil(totalMisItems / misItemsPerPage);
  const startIndex = (misCurrentPage - 1) * misItemsPerPage;
  const endIndex = startIndex + misItemsPerPage;
  const currentMisData = misData.slice(startIndex, endIndex);

  const getFilterName = () => {
    if (reportType === "loan") {
      return status === "all"
        ? "All Accounts"
        : status === "active"
          ? "Active"
          : "Closed";
    }

    if (reportType === "leads") {
      return status === "all"
        ? "All"
        : status === "approved"
          ? "Approved"
          : status === "rejected"
            ? "Rejected"
            : status === "disbursed"
              ? "Disbursed"
              : "Pending";
    }

    return "All";
  };

  const handleSubmit = () => {
    const newReport = {
      id: Date.now(),
      report_type:
        reportType === "loan"
          ? "Loan Accounts"
          : reportType === "leads"
            ? "Leads Report"
            : "Service Fee Report",
      filter_name: getFilterName(),
      status: "Processing",
      created_by: currentUser.empId,
      created_at: new Date().toLocaleString(),
    };

    setReports((prev) => [newReport, ...prev]);

    alert("Report Request Submitted!");
  };

  return (
    <div className="flex flex-col space-y-4 p-3">

      {/* ================= FORM CARD ================= */}
      <Card className="w-full p-6">
        <CardContent className="space-y-6">

          <PageHeader
            title="Reports & Analytics"
            description="Generate reports based on your selection"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">

            {/* Report Type */}
            <div>
              <label className="text-sm font-medium mb-2 block">
                Select Report
              </label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose Report Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="leads">Leads Report</SelectItem>
                  <SelectItem value="loan">Loan Accounts</SelectItem>
                  <SelectItem value="service_fee">Service Fee Report</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* STATUS */}
            {(reportType === "loan" || reportType === "leads") && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Status
                </label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {reportType === "loan" ? (
                      <>
                        <SelectItem value="all">All Accounts</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="all">All Leads</SelectItem>
                        <SelectItem value="approved">Approved</SelectItem>
                        <SelectItem value="rejected">Rejected</SelectItem>
                        <SelectItem value="disbursed">Disbursed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* DATE FILTER */}
            {reportType && (
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Date Filter
                </label>

                <div className="flex items-center gap-3">

                  {/* ALL DATA */}
                  <label
                    className={cn(
                      "flex items-center gap-2 border rounded-md px-3 h-10 cursor-pointer",
                      isAllData && "border-blue-500 bg-blue-50"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isAllData}
                      onChange={(e) => {
                        setIsAllData(e.target.checked);
                        if (e.target.checked) setDate(undefined);
                      }}
                    />
                    <span className="text-sm">All Data</span>
                  </label>

                  <span className="text-gray-400 text-sm">OR</span>

                  {/* DATE PICKER */}
                  {/* DATE PICKER */}
                  <Popover
                    open={isDatePickerOpen && !isAllData}
                    onOpenChange={setIsDatePickerOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        disabled={isAllData}
                        className={cn(
                          "w-[280px] justify-start text-left h-10",
                          !date && "text-muted-foreground",
                          isAllData && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date?.from ? (
                          date.to ? (
                            `${format(date.from, "dd MMM yyyy")} - ${format(
                              date.to,
                              "dd MMM yyyy"
                            )}`
                          ) : (
                            format(date.from, "dd MMM yyyy")
                          )
                        ) : (
                          "Select date range"
                        )}
                      </Button>
                    </PopoverTrigger>

                    <PopoverContent className="w-auto p-0 bg-white shadow-md rounded-md">

                      {/* ✅ 2 MONTH CALENDAR */}
                      <div className="p-3">
                        <Calendar
                          mode="range"
                          selected={tempDate}
                          onSelect={(range) => setTempDate(range)}
                          numberOfMonths={2}
                          disabled={{ after: new Date() }}
                          className="text-sm"
                        />
                      </div>

                      {/* FOOTER */}
                      <div className="flex items-center justify-between px-3 py-2 border-t bg-white">
                        <div className="text-xs text-gray-500">
                          {tempDate?.from && tempDate?.to
                            ? `${format(tempDate.from, "dd/MM/yyyy")} - ${format(
                              tempDate.to,
                              "dd/MM/yyyy"
                            )}`
                            : tempDate?.from
                              ? format(tempDate.from, "dd/MM/yyyy")
                              : "Select range"}
                        </div>

                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setTempDate(date);
                              setIsDatePickerOpen(false);
                            }}
                          >
                            Cancel
                          </Button>

                          <Button
                            size="sm"
                            className="bg-[#0B5FFF] hover:bg-[#0B5FFF]/90"
                            onClick={() => {
                              setDate(tempDate);
                              setIsAllData(false);
                              setIsDatePickerOpen(false);
                            }}
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
            )}
          </div>

          {/* BUTTON */}
          {reportType && (
            <div className="flex justify-end mt-4">
              <Button onClick={handleSubmit}>
                <Download className="mr-2 h-4 w-4" />
                Generate Report
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ================= REPORT LIST CARD ================= */}
      <Card className="w-full p-6">
        <CardContent>
          <h3 className="text-lg font-semibold mb-4">
            Requested Reports
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">Report</th>
                  <th className="p-2 border">Requested By</th>
                  <th className="p-2 border">Date</th>
                  <th className="p-2 border">Status</th>
                  <th className="p-2 border">Action</th>
                </tr>
              </thead>

              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="text-center">
                    <td className="p-2 border">
                      {r.report_type}
                      {r.filter_name ? ` - ${r.filter_name}` : ""}
                    </td>
                    <td className="p-2 border">{r.created_by}</td>
                    <td className="p-2 border">{r.created_at}</td>
                    <td className="p-2 border">
                      <span
                        className={cn(
                          "px-2 py-1 rounded text-xs",
                          r.status === "Completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        )}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="p-2 border">
                      {r.status === "Completed" ? (
                        <Button size="sm">Download</Button>
                      ) : (
                        <span className="text-gray-400">Processing...</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ================= DAILY MIS REPORT CARD ================= */}
      <Card className="w-full p-6">
        <CardContent>


          {/* MIS Filters */}
          {/* MIS HEADER WITH RIGHT SIDE CALENDAR */}
          <div className="flex items-center justify-between mb-4">

            <h3 className="text-lg font-semibold">
              Daily MIS Report
            </h3>

            {/* SMALL RIGHT DATE PICKER */}
            <div className="w-[180px]">
              <Popover
                open={isMisDatePickerOpen}
                onOpenChange={setIsMisDatePickerOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left h-9 text-sm",
                      !misDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {misDate
                      ? format(misDate, "dd MMM yyyy")
                      : "Select date"}
                  </Button>
                </PopoverTrigger>

                <PopoverContent
                  className="w-auto p-0 bg-white shadow-md rounded-md"
                  align="end"
                >
                  <Calendar
                    mode="single"
                    selected={misTempDate}
                    onSelect={(date) => setMisTempDate(date)}
                    disabled={{ after: new Date() }}
                  />

                  {/* FOOTER */}
                  <div className="flex items-center justify-between px-3 py-2 border-t">
                    <div className="text-xs text-gray-500">
                      {misTempDate
                        ? format(misTempDate, "dd/MM/yyyy")
                        : "Select date"}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setMisTempDate(misDate);
                          setIsMisDatePickerOpen(false);
                        }}
                      >
                        Cancel
                      </Button>

                      <Button
                        size="sm"
                        className="bg-[#0B5FFF] hover:bg-[#0B5FFF]/90 text-white"
                        onClick={() => {
                          setMisDate(misTempDate);
                          setIsMisDatePickerOpen(false);
                        }}
                      >
                        Apply
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-2 border">Date</th>
                  <th className="p-2 border">Action</th>
                </tr>
              </thead>

              <tbody>
                {/* Last 5 days MIS data */}
                {currentMisData.map((item) => (
                  <tr key={item.id} className="text-center">
                    <td className="p-2 border">
                      {item.date}
                    </td>
                    <td className="p-2 border">
                      <Button size="sm">Download</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">
              Showing {startIndex + 1} to {Math.min(endIndex, totalMisItems)} of {totalMisItems} entries
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={misCurrentPage === 1}
                onClick={() => setMisCurrentPage(misCurrentPage - 1)}
              >
                Previous
              </Button>
              {Array.from({ length: totalMisPages }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  variant="outline"
                  size="sm"
                  className={misCurrentPage === page ? "bg-blue-500 text-white" : ""}
                  onClick={() => setMisCurrentPage(page)}
                >
                  {page}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                disabled={misCurrentPage === totalMisPages}
                onClick={() => setMisCurrentPage(misCurrentPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Reports;