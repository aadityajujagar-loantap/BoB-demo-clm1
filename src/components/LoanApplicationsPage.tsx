import * as React from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { CalendarIcon, Download, Search, XCircle } from "lucide-react";
import { DateRange } from "react-day-picker";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, exportToCSV } from "@/lib/utils";
import PaginationComponent from "@/components/PaginationComponent";
import DataPage from "./Data/DataPage";

type LoanApplication = {
  sl: number;
  nbfcId: string;
  appId: string;
  status: "Approved" | "Rejected";
  name: string;
  tenure: number;
  nbfcDisbursedAmount: number;
  posAmount: number;
  createdOn: string;
};

type LoanStatusFilter = LoanApplication["status"] | "all";

const DEFAULT_STATUS_FILTER: LoanStatusFilter = "all";

const loanApplications: LoanApplication[] = [
  { sl: 1, nbfcId: "MFL710143367", appId: "APP8321270706", status: "Rejected", name: "Bajaj Finance", tenure: 18, nbfcDisbursedAmount: 358023, posAmount: 60492, createdOn: "2025-10-01" },
  { sl: 2, nbfcId: "MFL152345934", appId: "APP1523456789", status: "Approved", name: "IIFL Finance", tenure: 30, nbfcDisbursedAmount: 421875, posAmount: 221034, createdOn: "2025-10-25" },
  { sl: 3, nbfcId: "MFL503518478", appId: "APP5098277352", status: "Rejected", name: "Tata Capital", tenure: 30, nbfcDisbursedAmount: 151106, posAmount: 113345, createdOn: "2025-10-03" },
  { sl: 4, nbfcId: "MFL172345945", appId: "APP1723456789", status: "Approved", name: "Hero FinCorp", tenure: 24, nbfcDisbursedAmount: 318450, posAmount: 152908, createdOn: "2025-10-27" },
  { sl: 5, nbfcId: "MFL556047868", appId: "APP6276205905", status: "Rejected", name: "Shriram Finance", tenure: 30, nbfcDisbursedAmount: 145772, posAmount: 139776, createdOn: "2025-10-05" },
  { sl: 6, nbfcId: "MFL192345956", appId: "APP1923456789", status: "Approved", name: "Piramal Finance", tenure: 36, nbfcDisbursedAmount: 604210, posAmount: 334520, createdOn: "2025-10-29" },
  { sl: 7, nbfcId: "MFL352719439", appId: "APP1939987780", status: "Rejected", name: "Cholamandalam Finance", tenure: 30, nbfcDisbursedAmount: 396290, posAmount: 101423, createdOn: "2025-10-07" },
  { sl: 8, nbfcId: "MFL212345967", appId: "APP2123456789", status: "Approved", name: "TVS Credit Services", tenure: 18, nbfcDisbursedAmount: 276430, posAmount: 118640, createdOn: "2025-10-31" },
  { sl: 9, nbfcId: "MFL812345678", appId: "APP3456712345", status: "Rejected", name: "HDB Financial Services", tenure: 18, nbfcDisbursedAmount: 298765, posAmount: 167890, createdOn: "2025-10-09" },
  { sl: 10, nbfcId: "MFL232345978", appId: "APP2323456789", status: "Approved", name: "Capri Global Capital", tenure: 30, nbfcDisbursedAmount: 451260, posAmount: 248760, createdOn: "2025-11-02" },
  { sl: 11, nbfcId: "MFL134562789", appId: "APP9876534210", status: "Rejected", name: "Muthoot Finance", tenure: 36, nbfcDisbursedAmount: 512340, posAmount: 309876, createdOn: "2025-10-11" },
  { sl: 12, nbfcId: "MFL252345989", appId: "APP2523456789", status: "Approved", name: "CreditAccess Grameen", tenure: 24, nbfcDisbursedAmount: 238980, posAmount: 109430, createdOn: "2025-11-04" },
  { sl: 13, nbfcId: "MFL567891345", appId: "APP3456789123", status: "Rejected", name: "Mahindra Finance", tenure: 30, nbfcDisbursedAmount: 398765, posAmount: 201123, createdOn: "2025-10-13" },
  { sl: 14, nbfcId: "MFL272345990", appId: "APP2723456789", status: "Approved", name: "Aadhar Housing Finance", tenure: 36, nbfcDisbursedAmount: 539780, posAmount: 308910, createdOn: "2025-11-06" },
  { sl: 15, nbfcId: "MFL678912456", appId: "APP6789123456", status: "Rejected", name: "Aditya Birla Finance", tenure: 24, nbfcDisbursedAmount: 267890, posAmount: 124321, createdOn: "2025-10-15" },
  { sl: 16, nbfcId: "MFL292345901", appId: "APP2923456789", status: "Approved", name: "Aavas Financiers", tenure: 30, nbfcDisbursedAmount: 487650, posAmount: 255410, createdOn: "2025-11-08" },
  { sl: 17, nbfcId: "MFL891234678", appId: "APP8912345678", status: "Rejected", name: "L&T Finance", tenure: 24, nbfcDisbursedAmount: 325678, posAmount: 167890, createdOn: "2025-10-17" },
  { sl: 18, nbfcId: "MFL312345912", appId: "APP3123456789", status: "Approved", name: "ICICI Home Finance", tenure: 24, nbfcDisbursedAmount: 356900, posAmount: 182340, createdOn: "2025-11-10" },
  { sl: 19, nbfcId: "MFL102345890", appId: "APP1023456789", status: "Rejected", name: "Poonawalla Fincorp", tenure: 30, nbfcDisbursedAmount: 512345, posAmount: 271234, createdOn: "2025-10-19" },
  { sl: 20, nbfcId: "MFL332345923", appId: "APP3323456789", status: "Approved", name: "Can Fin Homes", tenure: 36, nbfcDisbursedAmount: 591240, posAmount: 319850, createdOn: "2025-11-12" },
  { sl: 21, nbfcId: "MFL122345912", appId: "APP1223456789", status: "Rejected", name: "Sundaram Finance", tenure: 24, nbfcDisbursedAmount: 329876, posAmount: 178934, createdOn: "2025-10-21" },
  { sl: 22, nbfcId: "MFL352345934", appId: "APP3523456789", status: "Approved", name: "Sammaan Capital", tenure: 30, nbfcDisbursedAmount: 468720, posAmount: 240110, createdOn: "2025-11-14" },
  { sl: 23, nbfcId: "MFL132345923", appId: "APP1323456789", status: "Rejected", name: "Manappuram Finance", tenure: 36, nbfcDisbursedAmount: 567890, posAmount: 345678, createdOn: "2025-10-23" },
  { sl: 24, nbfcId: "MFL372345945", appId: "APP3723456789", status: "Approved", name: "Five Star Business Finance", tenure: 18, nbfcDisbursedAmount: 310540, posAmount: 149670, createdOn: "2025-11-16" },
];

const nbfcOptions = Array.from(
  new Set(loanApplications.map((item) => item.name))
);

const formatAmount = (value: number) => `INR ${value.toLocaleString("en-IN")}`;

export default function LoanApplicationsPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();
  const activeBatchId = batchId ?? "ALL-BATCHES";
  const [searchQuery, setSearchQuery] = React.useState("");
  const [nbfcFilter, setNbfcFilter] = React.useState("all");
  const [statusFilter, setStatusFilter] = React.useState<LoanStatusFilter>(DEFAULT_STATUS_FILTER);
  const [date, setDate] = React.useState<DateRange | undefined>();
  const [tempDate, setTempDate] = React.useState<DateRange | undefined>();
  const [isDatePickerOpen, setIsDatePickerOpen] = React.useState(false);

  React.useEffect(() => {
    if (isDatePickerOpen) {
      setTempDate(date);
    }
  }, [isDatePickerOpen, date]);

  const filteredData = React.useMemo(() => {
    return loanApplications.filter((item) => {
      const search = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !search ||
        item.appId.toLowerCase().includes(search) ||
        item.name.toLowerCase().includes(search) ||
        item.status.toLowerCase().includes(search);
      const matchesNbfc = nbfcFilter === "all" || item.name === nbfcFilter;
      const matchesStatus = statusFilter === "all" || item.status === statusFilter;

      if (!matchesSearch || !matchesNbfc || !matchesStatus) {
        return false;
      }

      if (!date?.from) {
        return true;
      }

      const createdOn = new Date(item.createdOn);
      const start = startOfDay(date.from);
      const end = date.to
        ? endOfDay(date.to)
        : endOfDay(date.from);
      return isWithinInterval(createdOn, { start, end });
    });
  }, [date, nbfcFilter, searchQuery, statusFilter]);

  const columns = React.useMemo<ColumnDef<LoanApplication>[]>(
    () => [
      {
        accessorKey: "sl",
        header: () => <p className="text-center">SL</p>,
        cell: ({ row }) => <p className="text-center font-bold">{row.index + 1}</p>,
      },
      {
        accessorKey: "appId",
        header: () => <p className="text-center">App ID</p>,
        cell: ({ row }) => <p className="text-center uppercase">{row.original.appId}</p>,
      },
      {
        accessorKey: "status",
        header: () => <p className="text-center">Status</p>,
        cell: ({ row }) => {
          const statusClass = row.original.status === "Approved"
            ? "text-green-600"
            : "text-red-600";
          return (
            <p className={cn("text-center font-semibold", statusClass)}>
              {row.original.status}
            </p>
          );
        },
      },
      {
        accessorKey: "name",
        header: () => <p className="text-center">Name</p>,
        cell: ({ row }) => <p className="text-center capitalize">{row.original.name}</p>,
      },
      {
        accessorKey: "tenure",
        header: () => <p className="text-center">Tenure</p>,
        cell: ({ row }) => <p className="text-center">{row.original.tenure}</p>,
      },
      {
        accessorKey: "nbfcDisbursedAmount",
        header: () => <p className="text-center">NBFC Disbursed Amount</p>,
        cell: ({ row }) => (
          <p className="text-center">{formatAmount(row.original.nbfcDisbursedAmount)}</p>
        ),
      },
      {
        accessorKey: "posAmount",
        header: () => <p className="text-center">POS Amount</p>,
        cell: ({ row }) => <p className="text-center">{formatAmount(row.original.posAmount)}</p>,
      },
      {
        accessorKey: "createdOn",
        header: () => <p className="text-center">Created On</p>,
        cell: ({ row }) => (
          <p className="text-center">
            {new Date(row.original.createdOn).toLocaleDateString("en-GB")}
          </p>
        ),
      },
      {
        id: "actions",
        header: () => <p className="text-center">Actions</p>,
        cell: ({ row }) => (
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                navigate(`/loan-lists/${activeBatchId}/${row.original.appId}`)
              }
              className="text-blue-600 hover:bg-blue-50"
            >
              View More
            </Button>
          </div>
        ),
      },
    ],
    [activeBatchId, navigate]
  );

  const table = useReactTable({
    data: filteredData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const clearFilters = () => {
    setSearchQuery("");
    setNbfcFilter("all");
    setStatusFilter(DEFAULT_STATUS_FILTER);
    setDate(undefined);
    setTempDate(undefined);
    table.setPageIndex(0);
  };

  const hasActiveFilters =
    searchQuery !== "" ||
    nbfcFilter !== "all" ||
    statusFilter !== DEFAULT_STATUS_FILTER ||
    !!date?.from;

  const statusLabel =
    statusFilter === "all"
      ? "approved and rejected"
      : statusFilter.toLowerCase();
  const csvStatusLabel = statusFilter === "all" ? "all" : statusFilter.toLowerCase();

  const handleDownloadCsv = () => {
    const exportRows = filteredData.map((item, index) => ({
      SL: index + 1,
      "Application ID": item.appId,
      Status: item.status,
      Name: item.name,
      Tenure: item.tenure,
      "NBFC Disbursed Amount": item.nbfcDisbursedAmount,
      "POS Amount": item.posAmount,
      "Created On": item.createdOn,
    }));

    exportToCSV(
      exportRows,
      `loan-applications-${activeBatchId}-${csvStatusLabel}-${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  return (
    <div className="w-full px-6 py-4">
      <div className="bg-white shadow-sm rounded-lg mb-6 border border-[#D1E9FF]">
        <div className="p-4 border-b-2 border-[#C3EEFF] space-y-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-[#0A4DA2]">Loan Lists</h2>
            <p className="text-sm text-gray-500">
              Batch ID: {activeBatchId} | Showing {statusLabel} leads
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search loan leads..."
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  table.setPageIndex(0);
                }}
                className="pl-9 bg-[#C3EEFF] border border-[#BBDFFF] text-sm w-[260px] focus-visible:ring-0 focus-visible:ring-offset-0"
              />
            </div>

            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value as LoanStatusFilter);
                table.setPageIndex(0);
              }}
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={nbfcFilter}
              onValueChange={(value) => {
                setNbfcFilter(value);
                table.setPageIndex(0);
              }}
            >
              <SelectTrigger className="w-[220px]">
                <SelectValue placeholder="Filter by NBFC" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All NBFCs</SelectItem>
                {nbfcOptions.map((name) => (
                  <SelectItem key={name} value={name}>
                    {name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover open={isDatePickerOpen} onOpenChange={setIsDatePickerOpen}>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant="outline"
                  className={cn(
                    "w-[300px] justify-start text-left font-normal",
                    !date && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date?.from ? (
                    date.to ? (
                      <>
                        {format(date.from, "MMM d, yyyy")} -{" "}
                        {format(date.to, "MMM d, yyyy")}
                      </>
                    ) : (
                      format(date.from, "MMM d, yyyy")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-auto p-3 bg-white shadow-2xl border-none rounded-sm"
                align="end"
              >
                <Calendar
                  mode="range"
                  selected={tempDate}
                  onSelect={setTempDate}
                  numberOfMonths={2}
                  disabled={{ after: new Date() }}
                />
                <div className="flex items-center justify-end gap-2 border-t pt-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setTempDate(date);
                      setIsDatePickerOpen(false);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setDate(tempDate);
                      table.setPageIndex(0);
                      setIsDatePickerOpen(false);
                    }}
                  >
                    Apply
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              variant="outline"
              className="gap-2"
              onClick={handleDownloadCsv}
              disabled={filteredData.length === 0}
            >
              <Download className="h-4 w-4" />
              Export CSV
            </Button>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                className="gap-2 text-red-600 hover:text-red-700"
                onClick={clearFilters}
              >
                <XCircle className="h-4 w-4" />
                Clear
              </Button>
            )}
          </div>

          <p className="text-sm text-gray-500">
            Showing {filteredData.length} of {loanApplications.length} {statusLabel} leads
          </p>
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-full">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} className="text-sm font-bold">
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="text-sm text-center">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No {statusLabel} leads found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <PaginationComponent table={table} />
    </div>
  );
}

export function LoanApplicationDetailPage() {
  return <DataPage />;
}
