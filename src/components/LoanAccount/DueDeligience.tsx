import { useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";

type Props = {
  product_type?: string;
  onHomeLoanDocsComplete?: (isComplete: boolean) => void;
};

type DocType = "legal" | "technical" | "property";

export function DueDiligience({
  product_type,
  onHomeLoanDocsComplete,
  status
}: Props) {
  const isHomeLoan = product_type === "home_loan";

  const [selectedDoc, setSelectedDoc] = useState<DocType | null>(null);
  const [remarks, setRemarks] = useState("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const [docStatus, setDocStatus] = useState<Record<DocType, string>>({
    legal: "pending",
    technical: "pending",
    property: "pending",
  });

  if (!isHomeLoan) return null;

  const handleAction = (doc: DocType) => {
    setSelectedDoc(doc);
    setRemarks("");
    setUploadedFile(null);
  };

  const handleApprove = () => {
    if (!remarks) {
      alert("Please enter remarks before approving.");
      return;
    }

    setDocStatus((prev) => ({
      ...prev,
      [selectedDoc as DocType]: "approved",
    }));

    closeModal();
    checkAllApproved();
  };

  const handleReject = () => {
    if (!remarks) {
      alert("Please enter remarks before rejecting.");
      return;
    }

    setDocStatus((prev) => ({
      ...prev,
      [selectedDoc as DocType]: "rejected",
    }));

    closeModal();
  };

  const closeModal = () => {
    setSelectedDoc(null);
  };

  const checkAllApproved = () => {
    const allApproved = Object.values(docStatus).every(
      (status) => status === "approved"
    );
    if (allApproved) {
      onHomeLoanDocsComplete?.(true);
    }
  };

  const rows: { label: string; key: DocType }[] = [
    { label: "Legal Document", key: "legal" },
    { label: "Technical Document", key: "technical" },
    { label: "Property Document", key: "property" },
  ];

  return (
    <div className="space-y-4 pt-2">
      <div className="bg-white border p-3">
        <h3 className="font-semibold">Due Diligence Verification</h3>
        <p className="text-sm text-gray-500">
          Review and approve/reject required documents
        </p>
      </div>

      {/* Table */}
      <div className="bg-white border rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100">
            <tr>
              <th className="text-left px-4 py-2">Document Name</th>
              <th className="text-left px-4 py-2">Status</th>
              <th className="text-center px-4 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t">
                <td className="px-4 py-3">{row.label}</td>
                <td className="px-4 py-3">
                  {docStatus[row.key] === "approved" || status === "disbursed" && (
                    <span className="text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle size={16} /> Approved
                    </span>
                  )}
                  {docStatus[row.key] === "approved" || status === "disbursed" === "rejected" && (
                    <span className="text-red-600 font-medium flex items-center gap-1">
                      <XCircle size={16} /> Rejected
                    </span>
                  )}
                  {docStatus[row.key] === "approved" || status === "disbursed" === "pending" && (
                    <span className="text-orange-500 font-medium">
                      Pending
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  <button
                    onClick={() => handleAction(row.key)}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                    disabled={status === "disbursed"}
                  >
                    Take Action
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {selectedDoc && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
    
    {/* Gradient Border Wrapper */}
    <div className="p-[2px] rounded-xl bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 animate-fadeIn">
      
      {/* Modal Box */}
      <div className="bg-white rounded-xl w-[420px] p-6 space-y-4 shadow-2xl">

        {/* Header */}
        <div className="border-b pb-3">
          <h3 className="font-semibold text-lg capitalize text-gray-800">
            {selectedDoc} Document Review
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Verify and take appropriate action
          </p>
        </div>

        {/* Remarks */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Remarks
          </label>
          <textarea
            className="w-full border rounded-lg mt-1 p-2 text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none transition"
            rows={3}
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
        </div>

        {/* Upload */}
        <div>
          <label className="text-sm font-medium text-gray-700">
            Upload Supporting Document
          </label>
          <p className="text-xs text-gray-500 mb-1">If any</p>
          <input
            type="file"
            onChange={(e) =>
              setUploadedFile(e.target.files?.[0] || null)
            }
            className="w-full border rounded-lg p-2 text-sm file:bg-blue-50 file:text-blue-600 file:border-0 file:px-3 file:py-1 file:rounded file:mr-3"
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end gap-2 pt-3">
          <button
            onClick={closeModal}
            className="px-4 py-2 text-sm border rounded-lg hover:bg-gray-100 transition"
          >
            Cancel
          </button>

          <button
            onClick={handleReject}
            className="px-4 py-2 text-sm bg-red-600 text-white rounded-lg hover:bg-red-700 transition shadow"
          >
            Reject
          </button>

          <button
            onClick={handleApprove}
            className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow"
          >
            Approve
          </button>
        </div>

      </div>
    </div>
  </div>
)}

    </div>
  );
}
