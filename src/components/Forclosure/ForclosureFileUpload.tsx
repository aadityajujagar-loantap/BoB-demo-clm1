import React, { useRef, useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { ChevronDown, ArrowUpDown, Funnel, Upload } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import CardHeader from "../CardHeader";
import { assetPath } from "@/lib/utils";
import { Form, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { EmptyContentState } from "../Error";

import { useLazyDownloadSampleFileQuery } from "@/redux/features/forclosure/forclosureApi";
import { useUploadForclosureMutation } from "@/redux/features/forclosure/forclosureApi";
import { useSingleEnquiryMutation } from "@/redux/features/forclosure/forclosureApi";
import { toast } from "sonner";

import { getSelectedNbfcId } from "@/redux/features/nbfc/nbfcSlice";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

import {
  useGetForclosureBatchListQuery,
  useDownloadBatchMutation
} from "@/redux/features/forclosure/forclosureApi";

// ------------------ Form Schema ------------------
const formSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.size <= 50 * 1024 * 1024, {
      message: "Max file size is 50MB",
    })
    .refine((file) => {
      const allowedTypes = [
        "text/csv",
        "application/vnd.ms-excel",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel.sheet.macroenabled.12",
      ];

      const allowedExtensions = ["csv", "xls", "xlsx", "xlsm"];

      const fileExtension = file.name.split(".").pop()?.toLowerCase();

      return (
        allowedTypes.includes(file.type) ||
        allowedExtensions.includes(fileExtension || "")
      );
    }, {
      message: "Only csv, xls, xlsx, xlsm files allowed",
    }),
});

const ForclosureFileUpload: React.FC = () => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { file: undefined },
  });

  const selectedNbfcId = useSelector(getSelectedNbfcId);

  const navigate = useNavigate();
  const [globalFilter, setGlobalFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [downloadBatch] = useDownloadBatchMutation();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(15);

  const [processType, setProcessType] = useState("bulk");
  const [enquiryType, setEnquiryType] = useState("foreclosure");
  const [loanAccountNo, setLoanAccountNo] = useState("");
  const [uploadForclosure, { isLoading, isSuccess }] = useUploadForclosureMutation();

  // SINGLE OBJECT (not array)
  const [financialData, setFinancialData] = useState<any>(null);

  const [downloadSampleFile] = useLazyDownloadSampleFileQuery();

  const [fileName, setFileName] = useState("");
  const [singleEnquiry] = useSingleEnquiryMutation();

  // FORMAT LABEL
  const formatLabel = (key: string) => {
    return key
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const queryArgs = React.useMemo(() => ({
    page: currentPage,
    per_page: perPage,
    nbfc: selectedNbfcId ? String(selectedNbfcId) : "",
  }), [currentPage, perPage, selectedNbfcId]);

  const {
    data,
    isLoading: isFetching,
    isError,
    error,
    refetch
  } = useGetForclosureBatchListQuery(queryArgs, {
    refetchOnMountOrArgChange: true
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedNbfcId]);

  useEffect(() => {
    setFinancialData(null);
  }, [enquiryType]);

  useEffect(() => {
    if (processType !== "individual") {
      setFinancialData(null);
      setLoanAccountNo("");
    }
  }, [processType]);

  const batches = isError ? [] : (data?.data?.batches ?? []);
  // const batches = data?.data?.batches ?? [];

  const pagination = data?.data?.pagination || {
    current_page: 1,
    last_page: 1,
    total: 0,
    per_page: perPage,
  };

  const totalItems = Number(pagination.total ?? 0);
  const totalPages = Math.max(1, Math.ceil((totalItems || 0) / (pagination.per_page || perPage)));

  useEffect(() => {
    if (pagination.current_page && pagination.current_page !== currentPage) {
      setCurrentPage(pagination.current_page);
    }
  }, [pagination.current_page]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  const onSubmit = async (data: any) => {
    if (!data.file) return;

    try {
      const res = await uploadForclosure({
        file: data.file,
        entry_type: enquiryType,
      }).unwrap();

      toast.success("Uploaded successfully");

      form.reset();
      setFileName("");
      if (fileRef.current) fileRef.current.value = "";

      setIsModalOpen(false);

      if (res?.batch_id) {
        navigate(`/forclosure/${res.batch_id}`);
      }

      refetch();

    } catch (err: any) {
      console.error(err);

      let errorMessage = "Upload failed";

      if (err?.data?.errors) {
        errorMessage = Object.values(err.data.errors).flat().join(", ");
      } else if (err?.data?.message) {
        errorMessage = err.data.message;
      }

      toast.error(errorMessage);
    }
  };

  // SEARCH HANDLER
  const handleSingleSearch = async () => {
    if (!loanAccountNo) return;

    try {
      const res = await singleEnquiry({
        loan_account_number: loanAccountNo,
        entry_type: enquiryType,
      }).unwrap();

      if (res.success) {
        setFinancialData(res.data);
      }
    } catch (err) {
      toast.error("Error");
    }
  };

  const handleDownloadSample = async () => {
    try {
      const res = await downloadSampleFile().unwrap();

      const url = window.URL.createObjectURL(res);

      const link = document.createElement("a");
      link.href = url;
      link.download = "sampleEnquiryFile.csv";

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed", err);
      toast.error("Download failed");
    }
  };

  const handleDownload = async (batchId: string) => {
    try {
      const res = await downloadBatch(batchId).unwrap();

      const url = window.URL.createObjectURL(res);

      const link = document.createElement("a");
      link.href = url;
      link.download = `enquiry_${batchId}.csv`;

      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error("Download failed");
    }
  };

  return (
    <div className="flex flex-col space-y-4 p-3">
      <CardHeader
        title="Forclosure Upload"
        subtitle="Upload your forclosure files here."
      />

      {/* ================= TOP SECTION ================= */}
      <div className="bg-white rounded-xl shadow-sm p-6 border mb-4">
        <h1 className="text-2xl font-bold mb-4">
          Account Enquiry Utility
        </h1>

        <div className="border rounded-lg p-6 bg-gray-50">
          <h2 className="text-lg font-semibold mb-6">
            Select Enquiry Options
          </h2>

          <div className="grid grid-cols-2 gap-6">
            {/* PROCESS TYPE */}
            <div>
              <p className="text-sm font-medium mb-3">Process Type</p>

              <div className="space-y-3">
                <div
                  onClick={() => setProcessType("individual")}
                  className={`border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer ${processType === "individual"
                    ? "border-[#00ADEF] bg-[#EAF2FF]"
                    : "bg-white"
                    }`}
                >
                  <input type="radio" checked={processType === "individual"} readOnly />
                  <span>Individual Enquiry</span>
                </div>

                <div
                  onClick={() => setProcessType("bulk")}
                  className={`border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer ${processType === "bulk"
                    ? "border-[#00ADEF] bg-[#EAF2FF]"
                    : "bg-white"
                    }`}
                >
                  <input type="radio" checked={processType === "bulk"} readOnly />
                  <span className="font-medium">Bulk Enquiry</span>
                </div>
              </div>
            </div>

            {/* ENQUIRY TYPE */}
            <div>
              <p className="text-sm font-medium mb-3">Enquiry Type</p>

              <div className="space-y-3">
                <div
                  onClick={() => setEnquiryType("foreclosure")}
                  className={`border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer ${enquiryType === "foreclosure"
                    ? "border-[#00ADEF] bg-[#EAF2FF]"
                    : "bg-white"
                    }`} >
                  <input type="radio" checked={enquiryType === "foreclosure"} readOnly />
                  <span className="font-medium">Foreclosure</span>
                </div>

                <div
                  onClick={() => setEnquiryType("outstanding")}
                  className={`border rounded-lg px-4 py-3 flex items-center gap-3 cursor-pointer ${enquiryType === "outstanding"
                    ? "border-[#00ADEF] bg-[#EAF2FF]"
                    : "bg-white"
                    }`}
                >
                  <input type="radio" checked={enquiryType === "outstanding"} readOnly />
                  <span>Outstanding Balance</span>
                </div>
              </div>
            </div>
          </div>

          {/* SEARCH BOX */}
          {processType === "individual" && (
            <div className="bg-white rounded-xl shadow-sm p-4 border mt-6">
              <label className="block text-sm font-medium mb-2">
                Loan Account Number
              </label>

              <div className="flex gap-3">
                <input type="text" value={loanAccountNo} onChange={(e) => setLoanAccountNo(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleSingleSearch();
                    }}} placeholder="Enter loan account number" className="flex-1 px-4 border rounded-md bg-gray-100" />
                    
                  <Button disabled={!loanAccountNo} onClick={handleSingleSearch} className="bg-[#00ADEF] text-white">  Fetch Details </Button>
              </div>
            </div>
          )}

          {/* FINANCIAL DETAILS (DYNAMIC) */}
          {processType === "individual" && financialData && (
            <div className="bg-white rounded-xl shadow-sm p-6 border mt-4">
              <h2 className="text-lg font-semibold mb-6">
                {enquiryType === "foreclosure" ? "Foreclosure Details" : "Outstanding Balance Details"}
              </h2>
              <div className="grid grid-cols-3 gap-6">
                {Object.entries(financialData).map(([key, value]: any) => (
                  <div key={key}>
                    <p className="text-gray-500 text-sm">
                      {formatLabel(key)}
                    </p>
                    <p className="font-semibold text-[#00ADEF]">
                      {value ?? 0}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ================= BULK TABLE ================= */}
      {processType === "bulk" && (
        <div className="bg-white shadow-sm rounded-lg border border-[#D1E9FF]">
          {/* HEADER */}
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-lg font-bold text-[#00ADEF]">Batch List</h2>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
              <DialogTrigger asChild>
                <Button className="bg-[#00ADEF] text-white">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload File
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle className="text-xl font-bold text-[#00ADEF]">
                    Upload Forclosure File
                  </DialogTitle>
                  <p className="text-sm text-gray-500">
                    Download the sample format, upload your file.
                  </p>
                </DialogHeader>

                <div className="space-y-6">

                  {/* SAMPLE BUTTON */}
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-sm bg-white text-blue-600 border-blue-500 hover:bg-blue-50"
                      onClick={handleDownloadSample}
                    >
                      Export Sample File
                    </Button>
                  </div>

                  {/* FILE UPLOAD BOX */}
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)}>

                      <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50">

                        <img
                          src={assetPath("/images/icons/file_open.svg")}
                          alt="Upload"
                          className="w-16 mb-4"
                        />

                        <h3 className="font-semibold text-gray-700 mb-2">
                          Key Platform Fields & Expected Mapping Columns
                        </h3>

                        <p className="text-sm text-gray-500 text-center mb-6 max-w-md">
                          Upload your file in CSV, XLS, XLSX, XLSM format.
                        </p>

                        {/* IMPORTANT CHANGE HERE */}
                        <input
                          type="file"
                          accept=".csv,.xls,.xlsx,.xlsm"
                          ref={fileRef}
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];

                            setFileName(file?.name || "");
                            form.setValue("file", file, { shouldValidate: true });
                          }}
                        />


                        {fileName ? (
                          <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-lg border border-blue-200">
                            <span className="text-sm text-blue-700 font-medium">
                              {fileName}
                            </span>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setFileName("");
                                form.setValue("file", undefined);
                                if (fileRef.current) fileRef.current.value = "";
                              }}
                              className="h-6 px-2 text-red-600 hover:bg-red-50"
                            >
                              Remove
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            onClick={() => fileRef.current?.click()}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Choose File
                          </Button>
                        )}
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex justify-end gap-3 mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsModalOpen(false)}
                        >
                          Cancel
                        </Button>

                        {/* 🔥 CHANGE: type submit */}
                        <Button
                          type="submit"
                          disabled={!fileName || isLoading}
                        >
                          {isLoading ? "Uploading..." : "Upload & Process"}
                        </Button>
                      </div>

                    </form>
                  </Form>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="overflow-x-auto">
            <Table className="min-w-full">
              <TableHeader>
                <TableRow>
                  {[
                    "SL",
                    "Batch ID",
                    "Entry Type",
                    "Status",
                    "Entry Date",
                    "Actions",
                  ].map((h) => (
                    <TableHead key={h} className="text-sm font-bold text-left">
                      {h}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>

              <TableBody>
                {isFetching ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-6">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : isError || batches.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="p-0">
                      <div className="flex justify-center py-8">
                        <EmptyContentState
                          title="No Batches Found"
                          message="There are no collection batches available."
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  batches.map((b, idx) => {
                    const isDone = b.status === "Completed";

                    return (
                      <TableRow key={b.batch_id}>
                        <TableCell className="text-left">
                          {(pagination.current_page - 1) * pagination.per_page + idx + 1}
                        </TableCell>

                        <TableCell className="text-left">{b.batch_id}</TableCell>
                        <TableCell>{b.entry_type}</TableCell>
                        <TableCell>{b.status}</TableCell>

                        <TableCell>
                          {b.created_at
                            ? new Date(b.created_at).toLocaleDateString("en-GB")
                            : "-"}
                        </TableCell>

                        <TableCell>
                          <Button
                            disabled={!isDone}
                            className={
                              isDone
                                ? "bg-[#00ADEF] text-white"
                                : "bg-gray-400 text-white cursor-not-allowed"
                            }
                            onClick={() => handleDownload(b.batch_id)}
                          >
                            Download
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination & Page Size */}
          <div className="flex items-center justify-between mt-4 mb-4 px-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Rows per page:</span>
              <Select
                value={perPage.toString()}
                onValueChange={(v) => {
                  setPerPage(Number(v));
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

                {/* Page numbers */}
                {totalPages <= 7
                  ? Array.from({ length: totalPages }, (_, i) => (
                    <PaginationItem key={i}>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === i + 1}
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(i + 1);
                        }}
                        className="cursor-pointer"
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  ))
                  : (
                    <>
                      <PaginationItem>
                        <PaginationLink
                          href="#"
                          isActive={currentPage === 1}
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(1);
                          }}
                          className="cursor-pointer"
                        >
                          1
                        </PaginationLink>
                      </PaginationItem>

                      {currentPage > 3 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}

                      {[currentPage - 1, currentPage, currentPage + 1]
                        .filter((p) => p > 1 && p < totalPages)
                        .map((p) => (
                          <PaginationItem key={p}>
                            <PaginationLink
                              href="#"
                              isActive={currentPage === p}
                              onClick={(e) => {
                                e.preventDefault();
                                handlePageChange(p);
                              }}
                              className="cursor-pointer"
                            >
                              {p}
                            </PaginationLink>
                          </PaginationItem>
                        ))}

                      {currentPage < totalPages - 2 && (
                        <PaginationItem>
                          <PaginationEllipsis />
                        </PaginationItem>
                      )}

                      <PaginationItem>
                        <PaginationLink
                          href="#"
                          isActive={currentPage === totalPages}
                          onClick={(e) => {
                            e.preventDefault();
                            handlePageChange(totalPages);
                          }}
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
      )}
    </div>
  );
};

export default ForclosureFileUpload;