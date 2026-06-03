import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, CalendarIcon, XCircle, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { format, subDays, startOfMonth, endOfMonth, startOfToday, startOfYesterday, subMonths } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import useDebounce from "@/hooks/UseDebounce";
import {
  useGetDisbursementsQuery,
  useLazyExportDisbursementsQuery,
} from "@/redux/features/disbursement/disbursementApi";
import { getSelectedNbfcId } from "@/redux/features/nbfc/nbfcSlice";
import { Button as ActionButton } from "@/components/ui/button";
import { ErrorState, EmptyContentState } from "../Error";

/* ---------------- Types ---------------- */
type Disbursement = {
  id: number;
  app_id: string;
  lead_id: string;
  customer_name: string;
  mobilenumber: string;
  sanction_limit: string;
  created_at: string;
  status: string;
};

type DisbursementListResponse = {
  data?: {
    disbursements?: Disbursement[];
    pagination?: {
      current_page?: number;
      per_page?: number;
      total?: number;
      last_page?: number;
    };
  };
  disbursements?: Disbursement[];
};

const DUMMY_APPLICATIONS: Disbursement[] = [
  { id: 9001, app_id: "APP9001001", lead_id: "LD9001001", customer_name: "Ramesh Sharma", mobilenumber: "9876543210", sanction_limit: "425000", created_at: "2026-06-01T10:15:00Z", status: "Approved" },
  { id: 9002, app_id: "APP9001002", lead_id: "LD9001002", customer_name: "Priya Nair", mobilenumber: "9988776655", sanction_limit: "310000", created_at: "2026-06-01T11:20:00Z", status: "pending" },
  { id: 9003, app_id: "APP9001003", lead_id: "LD9001003", customer_name: "Amit Verma", mobilenumber: "9123456780", sanction_limit: "185000", created_at: "2026-06-02T09:05:00Z", status: "Rejected" },
  { id: 9004, app_id: "APP9001004", lead_id: "LD9001004", customer_name: "Sneha Kulkarni", mobilenumber: "9012345678", sanction_limit: "540000", created_at: "2026-06-02T13:45:00Z", status: "disbursed" },
  { id: 9005, app_id: "APP9001005", lead_id: "LD9001005", customer_name: "Vikram Singh", mobilenumber: "9345678901", sanction_limit: "275000", created_at: "2026-06-03T08:30:00Z", status: "Approved" },
  { id: 9006, app_id: "APP9001006", lead_id: "LD9001006", customer_name: "Ananya Iyer", mobilenumber: "9456789012", sanction_limit: "360000", created_at: "2026-06-03T12:10:00Z", status: "pending" },
];

export default function PendingApplication() {
  const navigate = useNavigate();

  /* ---------------- Redux ---------------- */
  const selectedNbfcId = useSelector(getSelectedNbfcId);

  /* ---------------- UI State ---------------- */
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 700);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Date Picker States
  const [date, setDate] = useState<DateRange | undefined>();
  const [tempDate, setTempDate] = useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  
  const [exportCsv] = useLazyExportDisbursementsQuery();
  const [isExporting, setIsExporting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  /* ---------------- API (NBFC INCLUDED) ---------------- */
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetDisbursementsQuery(
    {
      page: currentPage,
      per_page: pageSize,
      search: debouncedSearch || undefined,
      nbfc: selectedNbfcId || undefined, // ✅ NBFC triggers refetch
      status: statusFilter !== "all" ? statusFilter : undefined,
      from_date: date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
      to_date: date?.to ? format(date.to, "yyyy-MM-dd") : undefined,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  // Handle CSV export with current filters
  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await exportCsv({
        search: debouncedSearch || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        from_date: date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
        to_date: date?.to ? format(date.to, "yyyy-MM-dd") : undefined,
      }).unwrap();

      if (res?.blob) {
        const url = window.URL.createObjectURL(res.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = res?.filename || "disbursements.csv";
        a.click();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Export failed", error);
    } finally {
      setIsExporting(false);
    }
  };

  /* ---------------- Normalize API ---------------- */
  const disbursements = useMemo(() => {
    const response = data as DisbursementListResponse | undefined;
    return response?.data?.disbursements ?? response?.disbursements ?? [];
  }, [data]);

  const pagination = (data as DisbursementListResponse | undefined)?.data?.pagination ?? {
    current_page: currentPage,
    per_page: pageSize,
    total: disbursements.length,
    last_page: 1,
  };

  const totalItems = Number(pagination.total ?? 0);
  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / pagination.per_page)
  );

  /* ---------------- Preserve last good data on error ---------------- */
  const lastGoodDataRef = useRef<Disbursement[]>([]);

  useEffect(() => {
    if (!isError && disbursements.length > 0) {
      lastGoodDataRef.current = disbursements;
    }
  }, [disbursements, isError]);

  const displayData = useMemo(() => {
    const source = isError ? lastGoodDataRef.current : disbursements;
    let result = source.length > 0 ? source : DUMMY_APPLICATIONS;
    const search = debouncedSearch.toLowerCase();

    if (search) {
      result = result.filter((item) =>
        item.lead_id.toLowerCase().includes(search) ||
        item.app_id.toLowerCase().includes(search) ||
        item.customer_name.toLowerCase().includes(search)
      );
    }

    if (statusFilter !== "all") {
      result = result.filter(
        (item) => item.status.toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (date?.from) {
      const start = new Date(date.from);
      start.setHours(0, 0, 0, 0);
      const end = date.to ? new Date(date.to) : new Date(date.from);
      end.setHours(23, 59, 59, 999);
      result = result.filter((item) => {
        const createdAt = new Date(item.created_at);
        return createdAt >= start && createdAt <= end;
      });
    }

    return result;
  }, [date, debouncedSearch, disbursements, isError, statusFilter]);

  /* ---------------- Reset page on filter change ---------------- */
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedNbfcId]);

  useEffect(() => {
    if (isDatePickerOpen) {
      setTempDate(date);
    }
  }, [isDatePickerOpen, date]);

  /* ---------------- Pagination ---------------- */
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  /* ---------------- Date Presets ---------------- */
  const presets = [
    {
      label: "Today",
      getValue: () => ({
        from: startOfToday(),
        to: startOfToday(),
      }),
    },
    {
      label: "Yesterday",
      getValue: () => ({
        from: startOfYesterday(),
        to: startOfYesterday(),
      }),
    },
    {
      label: "Last 7 Days",
      getValue: () => ({
        from: subDays(startOfToday(), 6),
        to: startOfToday(),
      }),
    },
    {
      label: "Last 30 Days",
      getValue: () => ({
        from: subDays(startOfToday(), 29),
        to: startOfToday(),
      }),
    },
    {
      label: "This Month",
      getValue: () => ({
        from: startOfMonth(new Date()),
        to: new Date(),
      }),
    },
    {
      label: "Last Month",
      getValue: () => {
        const lastMonth = subMonths(new Date(), 1);
        return {
          from: startOfMonth(lastMonth),
          to: endOfMonth(lastMonth),
        };
      },
    },
    {
      label: "Custom Range",
      getValue: () => tempDate,
    },
  ];

  const [activePreset, setActivePreset] = useState<string>("Custom Range");

  const handleApply = () => {
    setDate(tempDate);
    setIsDatePickerOpen(false);
  };

  const handleCancel = () => {
    setTempDate(date);
    setIsDatePickerOpen(false);
  };

  const handlePresetClick = (preset: typeof presets[0]) => {
    setActivePreset(preset.label);
    const newRange = preset.getValue();
    if (newRange) {
      setTempDate(newRange);
    }
  };

  const handleClearAll = () => {
    setSearchQuery("");
    setStatusFilter("all");
    setDate(undefined);
    setTempDate(undefined);
    setActivePreset("Custom Range");
  };

  /* ---------------- Render ---------------- */
  return (
    <div className=" space-y-3">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Applications</h2>
        <p className="text-gray-600 ">
          List of Applications
        </p>
      </div>

      {/* Search */}
      <Card className="p-3">
        <CardContent>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 relative min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by Lead ID, App ID, or Customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="disbursed">Disbursed</SelectItem>
              </SelectContent>
            </Select>

            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={"outline"}
                  className={cn(
                    "w-[280px] justify-start border-gray text-left font-normal h-10",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "MMMM d, yyyy")} -{" "}
                        {format(date.to, "MMMM d, yyyy")}
                      </>
                    ) : (
                      format(date.from, "MMMM d, yyyy")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                  <div className="ml-auto opacity-50">▼</div>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 flex flex-col bg-white shadow-2xl border-none rounded-sm" align="end">
                <div className="flex">
                  {/* Preset Sidebar */}
                  <div className="flex flex-col w-[160px] border-r bg-gray-50/50">
                    {presets.map((p) => (
                      <button
                        key={p.label}
                        onClick={() => handlePresetClick(p)}
                        className={cn(
                          "px-4 py-2.5 text-left text-sm transition-colors hover:bg-gray-100",
                          activePreset === p.label
                            ? "bg-[#0389CC] text-white hover:bg-[#0378b2]"
                            : "text-gray-600"
                        )}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  {/* Calendar Section */}
                  <div className="p-2">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={date?.from}
                      selected={tempDate}
                      onSelect={(range) => {
                        setTempDate(range);
                        setActivePreset("Custom Range");
                      }}
                      numberOfMonths={2}
                      disabled={{ after: new Date() }}
                      className="rounded-none"
                      classNames={{
                        day_range_start: "bg-[#0389CC] text-white hover:bg-[#0378b2] focus:bg-[#0389CC] focus:text-white rounded-l-md",
                        day_range_end: "bg-[#0389CC] text-white hover:bg-[#0378b2] focus:bg-[#0389CC] focus:text-white rounded-r-md",
                        day_selected: "bg-[#0389CC] text-white hover:bg-[#0378b2] focus:bg-[#0389CC] focus:text-white",
                        day_range_middle: "aria-selected:bg-[#E6F4FB] aria-selected:text-[#0389CC] rounded-none",
                      }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between px-6 py-4 border-t bg-white">
                  <div className="text-sm font-medium text-gray-500">
                    {tempDate?.from && tempDate?.to ? (
                      <span>
                        {format(tempDate.from, "MM/dd/yyyy")} - {format(tempDate.to, "MM/dd/yyyy")}
                      </span>
                    ) : tempDate?.from ? (
                      format(tempDate.from, "MM/dd/yyyy")
                    ) : (
                      "Select a range"
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={handleCancel}
                      className="h-9 px-6 font-normal border-gray-300"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleApply}
                      className="h-9 px-6 font-normal bg-[#0389CC] hover:bg-[#0378b2]"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              variant="outline"
              onClick={handleClearAll}
              className="px-3 text-black-600 border-black-200 hover:bg-black-50 hover:text-black-700 hover:border-black-300"
            >
              <XCircle className="h-4 w-4 mr-1.5" />
              Clear All
            </Button>

            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Exporting...
                </>
              ) : (
                "Export CSV"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent>
          <div className="overflow-x-auto ">
            <Table className="!text-xs">
              <TableHeader>
                <TableRow>
                  <TableHead className="text-start">Lead ID</TableHead>
                  <TableHead className="text-start">Customer</TableHead>
                  <TableHead className="text-start">Sanction</TableHead>
                  <TableHead className="text-start">Status</TableHead>
                  <TableHead className="text-start">Created At</TableHead>
                  <TableHead className="text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      loading...
                    </TableCell>
                  </TableRow>
                ) : isError && displayData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="p-0">
                      <div className="flex justify-center py-8">
                        <ErrorState
                          title="Unable to Load Data"
                          message={`There was an error loading ${statusFilter} applications. Please try again later.`}
                          onRetry={refetch}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : displayData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="p-0">
                      <div className="flex justify-center py-8">
                        <EmptyContentState
                          title={`No ${statusFilter} Applications`}
                          message={`There are no ${statusFilter} applications at this time.`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayData.map((d) => {
                    return (
                      <TableRow key={d.id}>
                        <TableCell className="text-start">
                          {d.lead_id}
                        </TableCell>
                        <TableCell className="text-start">
                          <span
                            className="block truncate max-w-[200px]"
                            title={d.customer_name.toUpperCase()}
                          >
                            {d.customer_name.toUpperCase()}
                          </span>
                        </TableCell>
                        <TableCell className="text-start">
                          ₹{" "}
                          {Number(d.sanction_limit) || 0}
                        </TableCell>
                        <TableCell className="text-start">
                          {d?.status || "N/A"}
                        </TableCell>
                        <TableCell className="text-start">
                          {new Date(d.created_at).toLocaleString("en-GB")}
                        </TableCell>
                        <TableCell className="text-center">
                          <ActionButton
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate(`/applications/${d.lead_id}`)
                            }
                          >
                            View
                          </ActionButton>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {/* Pagination & Page Size */}
      <div className="flex items-center justify-between mt-4 px-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Rows per page:</span>
          <Select
            value={pageSize.toString()}
            onValueChange={(v) => {
              setPageSize(Number(v));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-[70px] bg-white h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Pagination className="w-auto ml-auto mr-0">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => handlePageChange(currentPage - 1)}
                className={
                  currentPage === 1
                    ? "opacity-50 pointer-events-none"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>

            {totalPages <= 7 ? (
              [...Array(totalPages)].map((_, i) => (
                <PaginationItem key={i}>
                  <PaginationLink
                    isActive={currentPage === i + 1}
                    onClick={() => handlePageChange(i + 1)}
                    className="cursor-pointer"
                  >
                    {i + 1}
                  </PaginationLink>
                </PaginationItem>
              ))
            ) : (
              <>
                <PaginationItem>
                  <PaginationLink
                    isActive={currentPage === 1}
                    onClick={() => handlePageChange(1)}
                    className="cursor-pointer"
                  >
                    1
                  </PaginationLink>
                </PaginationItem>

                {currentPage > 3 && <PaginationEllipsis />}

                {[currentPage - 1, currentPage, currentPage + 1]
                  .filter((p) => p > 1 && p < totalPages)
                  .map((p) => (
                    <PaginationItem key={p}>
                      <PaginationLink
                        isActive={currentPage === p}
                        onClick={() => handlePageChange(p)}
                        className="cursor-pointer"
                      >
                        {p}
                      </PaginationLink>
                    </PaginationItem>
                  ))}

                {currentPage < totalPages - 2 && <PaginationEllipsis />}

                <PaginationItem>
                  <PaginationLink
                    isActive={currentPage === totalPages}
                    onClick={() => handlePageChange(totalPages)}
                    className="cursor-pointer"
                  >
                    {totalPages}
                  </PaginationLink>
                </PaginationItem>
              </>
            )}

            <PaginationItem>
              <PaginationNext
                onClick={() => handlePageChange(currentPage + 1)}
                className={
                  currentPage === totalPages
                    ? "opacity-50 pointer-events-none"
                    : "cursor-pointer"
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
