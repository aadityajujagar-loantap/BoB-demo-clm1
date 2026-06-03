import { CheckCircle, Package } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

export function PoolBatchHeader() {
  const navigate = useNavigate();
  const { batchId } = useParams<{ batchId: string }>();
  const activeBatchId = batchId ?? "POL987868787";

  return (
    <div className="bg-white rounded-2xl shadow-lg p-8">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-gradient-to-br from-[#B8E6FF] to-[#007BC3]/20 rounded-2xl p-4">
              <Package className="w-8 h-8 text-[#007BC3]" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-gray-900">Pool Batch Summary</h1>
                <Badge className="bg-green-500 hover:bg-green-600 px-3 py-1">
                  Completed
                </Badge>
              </div>
              <p className="text-gray-500">
                Batch ID: {activeBatchId} | Uploaded on 08 Nov 2024, 10:42 AM
              </p>
            </div>
          </div>

          <Button
            className="gap-2 bg-green-600 hover:bg-green-700 text-white transition-colors xl:self-center"
            onClick={() =>
              navigate(`/loan-lists/${activeBatchId}`)
            }
          >
            <CheckCircle className="w-4 h-4" />
            View Loan Applications
          </Button>
        </div>
      </div>
    </div>
  );
}
