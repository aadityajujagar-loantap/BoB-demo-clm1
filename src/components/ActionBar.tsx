import { Play, CheckCircle, XCircle, Send, Download } from 'lucide-react';
import { Button } from './ui/button';
import { exportToCSV } from '@/lib/utils';

export function ActionBar() {
  const handleDownloadSummary = () => {
    exportToCSV(
      [
        {
          "Batch ID": "POL987868787",
          "Total Applications": 1847,
          "Approved Applications": 1337,
          "Rejected Applications": 421,
          "Pending Review": 89,
          "Buyout Requested": "INR 32.8 Cr",
          "Approved Amount": "INR 28.4 Cr",
          "Disbursed Amount": "INR 28.4 Cr",
          "BRE Status": "Completed",
          "Disbursement Status": "Completed",
        },
      ],
      `pool-summary-${new Date().toISOString().slice(0, 10)}.csv`
    );
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-3">
      <div className="flex flex-wrap gap-4 justify-center md:justify-end">
        <Button 
          variant="outline"
          className="gap-2 hover:bg-[#B8E6FF] hover:text-[#007BC3] hover:border-[#007BC3] transition-colors"
        >
          <Play className="w-4 h-4" />
          Run BRE Again
        </Button>
        
        <Button 
          variant="outline"
          className="gap-2 hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition-colors disabled:opacity-50"
        >
          <XCircle className="w-4 h-4" />
          Reject Entire Batch
        </Button>

        <Button 
          variant="outline"
          className="gap-2 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300 transition-colors"
          onClick={handleDownloadSummary}
        >
          <Download className="w-4 h-4" />
          Download Pool Summary
        </Button>
        
        <Button 
          className="gap-2 bg-blue-600 hover:bg-blue-700 text-white transition-colors"
        >
          <Send className="w-4 h-4" />
          Disburse Approved Loans
        </Button>
        
        <Button 
          className="gap-2 bg-green-600 hover:bg-green-700 text-white transition-colors"
        >
          <CheckCircle className="w-4 h-4" />
          Approve Buyout
        </Button>
      </div>
    </div>
  );
}
