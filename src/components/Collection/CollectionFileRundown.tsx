import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";
import { SkeletonTable } from "../ui/skeleton-table";
import { useParams } from "react-router-dom";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationPrevious,
    PaginationNext,
} from "@/components/ui/pagination";
import {
    useGetBatchProgressQuery,
    useGetCollectionBatchDetailsQuery,
    useGetCollectionListByBatchIdQuery,
    usePushCollectionBatchMutation,
    useLazyExportCollectionsQuery
} from "@/redux/features/collection/collectionApi";
import { getSelectedNbfcId } from "@/redux/features/nbfc/nbfcSlice";
import { useSelector } from "react-redux";
import { EmptyContentState, ErrorState } from "../Error";
import { Button } from "../ui/button";
import { toast } from "sonner";

const CollectionFileRundown = () => {
    const { batchId } = useParams<{ batchId: string }>();
    const selectedNbfcId = useSelector(getSelectedNbfcId);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);

    const [pushCollectionBatch, { isLoading: pushLoading }] =
        usePushCollectionBatchMutation();

    const [exportCollections] = useLazyExportCollectionsQuery();

    const [currentPage, setCurrentPage] = useState(1);
    const [polling, setPolling] = useState(false);
    const perPage = 10;

    /* ================================
       COLLECTION LIST
    ================================= */
    const {
        data,
        isLoading,
        isFetching,
        isError,
        refetch: refetchCollectionData,
    } = useGetCollectionListByBatchIdQuery({
        batchId: batchId!,
        page: currentPage,
        per_page: perPage,
    });

    /* ================================
       BATCH DETAILS
    ================================= */
    const {
        data: batchDetailsData,
        refetch: refetchBatchDetails,
    } = useGetCollectionBatchDetailsQuery(batchId!);

    /* ================================
       BATCH PROGRESS (POLLING)
    ================================= */
    const { data: progressData } = useGetBatchProgressQuery(batchId!, {
        skip: !batchId,
        pollingInterval: polling ? 10000 : 0, // 🔁 every 10 sec
    });

    /* ================================
       DERIVED VALUES
    ================================= */
    const total = progressData?.data?.total ?? 0;
    const processed = progressData?.data?.processed ?? 0;
    const failed = progressData?.data?.failed ?? 0;
    const pending = progressData?.data?.pending ?? 0;

    const processedPercent = total ? (processed / total) * 100 : 0;
    const failedPercent = total ? (failed / total) * 100 : 0;
    const pendingPercent = total ? (pending / total) * 100 : 0;

    const isCompleted = total > 0 && processed + failed === total;

    /* ================================
       AUTO STOP POLLING
    ================================= */
    useEffect(() => {
        if (isCompleted) {
            setPolling(false);
            toast.success("✅ Batch processing completed!");
            refetchCollectionData();
            refetchBatchDetails();
        }
    }, [isCompleted]);

    useEffect(() => {
        if (batchDetailsData?.data?.status === "processing") {
            setPolling(true);
        }
    }, [batchDetailsData]);

    /* ================================
       HANDLE PUSH
    ================================= */
    const handlePush = async (batchId: string) => {
        try {
            const res = await pushCollectionBatch({
                batch_id: batchId,
            }).unwrap();

            if (res.success) {
                toast.success("Batch processing started.");
                setPolling(true); // restart polling
                refetchBatchDetails();
            } else {
                toast.error(res.message || "Failed to start batch.");
            }
        } catch (error: any) {
            toast.error(
                error?.data?.message ||
                "Failed to process batch. Please try again."
            );
        }
    };

    const handleExport = async () => {
        try {
          const res = await exportCollections({
            batch_id: batchId 
          }).unwrap();
    
          if (res) {
            const url = window.URL.createObjectURL(res);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${batchId}_collections.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
          }
        } catch (error) {
          console.error("Export failed:", error);
        }
      };

    /* ================================
       NBFC CHANGE RESET
    ================================= */
    useEffect(() => {
        setCurrentPage(1);
        refetchCollectionData();
        refetchBatchDetails();
    }, [selectedNbfcId]);

    const rows = data?.data?.loans ?? [];
    const summary = batchDetailsData?.summary;
    const collectionCount = summary?.total_count ?? 0;
    const totalAmount = summary?.total_amount ?? 0;
    const pagination = data?.data?.pagination ?? {
        current_page: 1,
        per_page: perPage,
        total: 0,
        last_page: 1,
    };

    const totalPages = pagination.last_page;

    const handlePageChange = (page: number) => {
        if (page < 1 || page > totalPages) return;
        setCurrentPage(page);
    };

    return (
        <div className="flex flex-col space-y-4 p-3">

            {/* ================= HEADER ================= */}
            <div className="bg-white shadow-sm rounded-lg p-5 space-y-3">
                <div className="flex items-center justify-between">
                    <span className="flex space-x-2 text-sm text-[#62748E] items-center">
                        <p className="font-bold">Batch ID:</p>
                        <p>{batchId}</p>
                        <Badge variant="outline" className="text-lg font-semibold">
                            {batchDetailsData?.data?.status}
                        </Badge>
                    </span>

                    {!isCompleted && (
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={pushLoading || polling}
                            onClick={() => setConfirmModalOpen(true)}
                        >
                            {polling ? "Processing..." : "Process Batch"}
                        </Button>
                    )}
                </div>
            </div>

            {/* ================= PROGRESS BAR ================= */}
            <div className="bg-white shadow-sm rounded-xl p-6 space-y-4">

                {/* Legend */}
                <div className='flex items-center justify-between'>
                    <div className="flex gap-6 text-sm font-medium text-gray-600">
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-green-500" />
                            Processed ({processed})
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-red-500" />
                            Failed ({failed})
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="w-3 h-3 rounded-full bg-yellow-400" />
                            Pending ({pending})
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExport}
                    >
                        Download Report
                    </Button>
                </div>

                {/* Bar */}
                <div className="w-full bg-gray-200 rounded-full h-7 flex overflow-hidden">

                    <div
                        className="flex items-center justify-center text-xs font-semibold text-white 
                        bg-gradient-to-r from-green-400 to-green-600 
                        transition-all duration-700"
                        style={{ width: `${processedPercent}%` }}
                    >
                        {processedPercent > 8 && `${processedPercent?.toFixed(0)}%`}
                    </div>

                    <div
                        className="flex items-center justify-center text-xs font-semibold text-white 
                        bg-gradient-to-r from-red-400 to-red-600 
                        transition-all duration-700"
                        style={{ width: `${failedPercent}%` }}
                    >
                        {failedPercent > 8 && `${failedPercent?.toFixed(0)}%`}
                    </div>

                    <div
                        className="flex items-center justify-center text-xs font-semibold text-black 
                        bg-gradient-to-r from-yellow-300 to-yellow-500 
                        transition-all duration-700"
                        style={{ width: `${pendingPercent}%` }}
                    >
                        {pendingPercent > 8 && `${pendingPercent?.toFixed(0)}%`}
                    </div>
                </div>

                {isCompleted && (
                    <div className="text-green-600 font-semibold text-sm animate-pulse">
                        ✅ Batch Processing Completed
                    </div>
                )}
            </div>

            {/* ================= TABLE ================= */}
            <div className="bg-white shadow-sm rounded-lg p-5">
                {isLoading || isFetching ? (
                    <SkeletonTable rows={5} columns={6} />
                ) : isError ? (
                    <ErrorState
                        title="Unable to Load Collection Data"
                        message="There was an error loading the collection batch data."
                        onRetry={refetchCollectionData}
                    />
                ) : rows.length === 0 ? (
                    <EmptyContentState
                        title="No records found for this Batch."
                        message="There are no collection leads available."
                    />
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {[
                                        "Loan ID",
                                        "NBFC ID",
                                        "Bank Principal",
                                        "Bank Interest",
                                        "Bank Charge",
                                        "Status",
                                        "Message"
                                    ].map((h) => (
                                        <TableHead key={h}>{h}</TableHead>
                                    ))}
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {rows.map((row: any) => (
                                    <TableRow key={row.loan_id}>
                                        <TableCell>{row?.loan_account_number}</TableCell>
                                        <TableCell>{row.nbfc_ref_no}</TableCell>
                                        <TableCell>{row.bank_principal}</TableCell>
                                        <TableCell>{row.bank_interest}</TableCell>
                                        <TableCell>{row.bank_charges}</TableCell>
                                        <TableCell
                                            className={`font-semibold ${row.status === "pending"
                                                ? "text-yellow-600"
                                                : row.status === "failed"
                                                    ? "text-red-500"
                                                    : "text-green-600"
                                                }`}
                                        >
                                            {row.status.toUpperCase()}
                                        </TableCell>
                                        <TableCell>{row?.comment}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <div className="flex justify-end mt-4 items-center gap-3">
                            <Pagination>
                                <PaginationContent>

                                    {/* PREVIOUS */}
                                    <PaginationItem>
                                        <PaginationPrevious
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            className={
                                                currentPage === 1
                                                    ? "opacity-50 pointer-events-none"
                                                    : ""
                                            }
                                        />
                                    </PaginationItem>

                                    {/* PAGE NUMBERS */}
                                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                                        .slice(
                                            Math.max(0, currentPage - 3),
                                            Math.min(totalPages, currentPage + 2)
                                        )
                                        .map((page) => (
                                            <PaginationItem key={page}>
                                                <PaginationLink
                                                    href="#"
                                                    isActive={currentPage === page}
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        handlePageChange(page);
                                                    }}
                                                >
                                                    {page}
                                                </PaginationLink>
                                            </PaginationItem>
                                        ))}

                                    {/* NEXT */}
                                    <PaginationItem>
                                        <PaginationNext
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            className={
                                                currentPage === totalPages
                                                    ? "opacity-50 pointer-events-none"
                                                    : ""
                                            }
                                        />
                                    </PaginationItem>

                                </PaginationContent>
                            </Pagination>
                        </div>
                    </>
                )}
            </div>
            {confirmModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">

                    <div className="bg-white rounded-2xl shadow-2xl w-[380px] p-6 transform transition-all scale-100">

                        {/* 🔷 Header */}
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 flex items-center justify-center rounded-full bg-blue-100">
                                <span className="text-blue-600 text-lg">📤</span>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold text-gray-800">
                                    Confirm Batch Processing
                                </h3>
                                <p className="text-xs text-gray-500">
                                    Please review before proceeding
                                </p>
                            </div>
                        </div>

                        {/* 🔶 Summary Card */}
                        <div className="bg-gray-50 border rounded-xl p-4 mb-5 space-y-3">

                            <div className="flex justify-between">
                                <span>Total Collections</span>
                                <span>{summary?.total_count ?? 0}</span>
                            </div>

                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Principal</span>
                                <span>₹{(summary?.total_bank_principal ?? 0).toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Interest</span>
                                <span>₹{(summary?.total_bank_interest ?? 0).toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Charges</span>
                                <span>₹{(summary?.total_bank_charges ?? 0).toLocaleString()}</span>
                            </div>

                            <div className="border-t pt-2 flex justify-between font-bold text-green-600">
                                <span>Total Amount</span>
                                <span>₹{(summary?.total_amount ?? 0).toLocaleString()}</span>
                            </div>

                        </div>

                        {/* ⚠️ Warning */}
                        <div className="text-[11px] text-yellow-600 bg-yellow-50 border border-yellow-200 rounded-md p-2 mb-4">
                            ⚠ This action will start processing the batch and cannot be undone.
                        </div>

                        {/* 🔘 Actions */}
                        <div className="flex justify-end gap-3">

                            <button
                                onClick={() => setConfirmModalOpen(false)}
                                className="text-xs px-4 py-2 rounded-md border text-gray-600 hover:bg-gray-100 transition"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={() => {
                                    handlePush(batchId!);
                                    setConfirmModalOpen(false);
                                }}
                                className="text-xs px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition shadow-sm"
                            >
                                Proceed
                            </button>

                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CollectionFileRundown;