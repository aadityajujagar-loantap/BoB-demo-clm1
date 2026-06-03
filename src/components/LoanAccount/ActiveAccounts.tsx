import { useEffect, useRef, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Search, CalendarIcon, XCircle, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { format, subDays, startOfMonth, endOfMonth, startOfToday, startOfYesterday, subMonths, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";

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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import useDebounce from "@/hooks/UseDebounce";
import { getSelectedNbfcId } from "@/redux/features/nbfc/nbfcSlice";
import { Button as ActionButton } from "@/components/ui/button";
import { useGetLoanAccountDetailsQuery, useLazyExportLoansQuery } from "@/redux/features/loan/loanApi";
import { ErrorState, EmptyContentState } from "../Error";

/* ---------------- Types ---------------- */
type Disbursement = {
  id: number;
  nbfc_ref_no: string;
  loan_tenure: string;
  loan_id: string;
  loan_account_number: string;
  bank_sanction_amount?: string | null;
  customer_name: string;
  mobile_number: string;
  sanction_limit: string;
  bank_loan_date: string;
  loan_status: string;
  created_at?: string;
};

export default function ActiveAccounts() {
  const navigate = useNavigate();

  /* ---------------- Redux ---------------- */
  const selectedNbfcId = useSelector(getSelectedNbfcId);

  /* ---------------- UI State ---------------- */
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery.trim(), 300);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Date Picker States
  const [date, setDate] = useState<DateRange | undefined>();
  const [tempDate, setTempDate] = useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<string>("Custom Range");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [exportLoans] = useLazyExportLoansQuery();
  const [isExporting, setIsExporting] = useState(false);

  /* ---------------- API (NBFC INCLUDED) ---------------- */
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useGetLoanAccountDetailsQuery(
    {
      page: currentPage,
      per_page: pageSize,
      search: debouncedSearch || undefined,
      status: statusFilter !== "all" ? statusFilter : undefined,
      from_date: date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
      to_date: date?.to ? format(date.to, "yyyy-MM-dd") : undefined,
    },
    {
      refetchOnMountOrArgChange: true,
    }
  );

  /* ---------------- Normalize API ---------------- */
  const disbursements: Disbursement[] =
    (data as any)?.data?.loans ?? [];

  const pagination = (data as any)?.data?.pagination ?? {
    current_page: currentPage,
    per_page: pageSize,
    total: disbursements.length,
    last_page: 1,
  };

  const totalItems = Number(pagination.total ?? 0);
  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / (pagination.per_page ?? pageSize))
  );

  /* ---------------- Preserve last good data on error ---------------- */
  const lastGoodDataRef = useRef<Disbursement[]>([]);

  useEffect(() => {
    if (!isError && disbursements.length > 0) {
      lastGoodDataRef.current = disbursements;
    }
  }, [disbursements, isError]);

  const displayData = useMemo(() => {
    let result = isError ? lastGoodDataRef.current : disbursements;

    // Local Filtering by Date Range
    if (date?.from) {
      const start = startOfDay(date.from);
      const end = date.to ? endOfDay(date.to) : endOfDay(date.from);
      
      result = result.filter((d: Disbursement) => {
        try {
          if (!d.created_at) return false;
          const itemDate = new Date(d.created_at);
          return isWithinInterval(itemDate, { start, end });
        } catch (e) {
          return true;
        }
      });
    }

    // Local Sorting (CreatedAt Descending)
    return [...result].sort((a, b) => {
      const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
      const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
      return dateB - dateA;
    });
  }, [disbursements, isError, date]);

  /* ---------------- Reset page on filter change ---------------- */
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedNbfcId, date]);

  useEffect(() => {
    if (isDatePickerOpen) {
      setTempDate(date);
    }
  }, [isDatePickerOpen, date]);

  /* ---------------- Refetch when NBFC changes ---------------- */
  useEffect(() => {
    if (selectedNbfcId) {
      refetch();
    }
  }, [selectedNbfcId, refetch]);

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

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await exportLoans({
        search: debouncedSearch || undefined,
        status: statusFilter !== "all" ? statusFilter : undefined,
        from_date: date?.from ? format(date.from, "yyyy-MM-dd") : undefined,
        to_date: date?.to ? format(date.to, "yyyy-MM-dd") : undefined,
      }).unwrap();

      if (res) {
        const url = window.URL.createObjectURL(res);
        const a = document.createElement("a");
        a.href = url;
        a.download = `loans_${format(new Date(), "yyyyMMdd_HHmmss")}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      setIsExporting(false);
    }
  };

  /* ---------------- Render ---------------- */
  return (
    <div className=" space-y-3">
      {/* Header */}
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

            <Select value={statusFilter} onValueChange={(v: string) => setStatusFilter(v)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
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
                  <TableHead className="text-start">Loan ID</TableHead>
                  <TableHead className="text-start">Customer</TableHead>
                  <TableHead className="text-start">Status</TableHead>
                  <TableHead className="text-start">Mobile</TableHead>
                  <TableHead className="text-start">Sanction</TableHead>
                  <TableHead className="text-start">Tenure</TableHead>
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
                ) : isError ? (
                  <TableRow>
                    <TableCell colSpan={8} className="p-0">
                      <div className="flex justify-center py-8">
                        <ErrorState
                          title="Unable to Load Data"
                          message="There was an error loading active accounts. Please try again later."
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
                          title="No Active Accounts"
                          message="There are no active loan accounts at this time."
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  displayData.map((d) => {
                    return (
                      <TableRow key={d.id}>
                        <TableCell className="text-start">
                          {d.nbfc_ref_no}
                        </TableCell>
                        <TableCell className="text-start">
                          {d?.loan_account_number}
                        </TableCell>
                        <TableCell className="text-start capitalize">
                          <span
                            className="block truncate max-w-[160px]"
                            title={d.customer_name}
                          >
                            {d.customer_name}
                          </span>
                        </TableCell>
                        <TableCell className="text-start">
                          {d?.loan_status.toUpperCase()}
                        </TableCell>
                        <TableCell className="text-start">
                          {d.mobile_number}
                        </TableCell>
                        <TableCell className="text-start">
                          ₹{" "}
                          {(Number(d.sanction_limit) || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-start">
                          {d.loan_tenure} months
                        </TableCell>
                        <TableCell className="text-start">
                          { new Date(d.bank_loan_date).toLocaleDateString("en-GB") }  
                        </TableCell>
                        <TableCell className="text-center">
                          <ActionButton
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              navigate(`/loans/${d.loan_id}`)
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
