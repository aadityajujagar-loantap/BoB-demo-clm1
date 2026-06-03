import { useState } from 'react';
import { LoanHeader } from '../LoanHeader';
import { DetailedLoanInfoTab } from '../DetailedLoanInfoTab';
import { LoanInformations } from '../LoanInformations';
import CollectionsTable from "../CollectionsTable";
import { Payments } from '../Payments';
import { useParams } from 'react-router-dom';
import { useGetLoanAccountAppDetailsQuery } from '@/redux/features/loan/loanApi';
import DetailsViewSkeleton from '../DetailsViewSkeleton';
import { RepaymentSchedule } from './RepaymentSchedule';
import LoanStatement from './LoanStatement';
import { Documents } from './Documents';
import { CriteriaMatch } from '../CriteriaMatch/CriteriaMatch';
import { Clock, Download, FileText, HelpCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { useSelector } from 'react-redux';

// Navigation tabs


function LoanDetails() {
  const [activeTab, setActiveTab] = useState('Dashboard');

  const { id } = useParams();
  const [activeRightTab, setActiveRightTab] = useState('criteria');

  const { data: loanData, isLoading } = useGetLoanAccountAppDetailsQuery(id || "");
  const d = (loanData as any)?.data;
  const user = useSelector((state: any) => state.auth.user);

  if (isLoading || !user) {
    return <DetailsViewSkeleton />;
  }

  const tabs = user.user_type === 'nbfc' 
    ? ['Dashboard', 'Detailed Loan Info', 'Documents']
    : ['Dashboard', 'Detailed Loan Info', 'Repayments', 'Statement', 'Documents', 'BRE Criteria'];

  const auditData = JSON.parse(d?.disbursements?.bre_audit || '[]');
  const PassedRules = auditData.filter((rule: any) => rule.result === 'Pass').length;
  const FailedRules = auditData.filter((rule: any) => rule.result === 'Fail').length;
  return (
    <div className="min-h-screen bg-[#F0F9FF] ">
      <div className="max-w-[1750px] mx-auto p-3">
        {/* Main 2-Column Grid (Main Content + Activity Sidebar) */}
        <div className="grid grid-cols-[1fr_390px] gap-2">

          {/* MIDDLE COLUMN: Profile Header + Tabs & Main Content */}
          <div className="max-h-[calc(100vh-24px)] overflow-y-auto pr-1 scroll-container">
            <div className="sticky top-0 z-30 space-y-0 bg-[#F0F9FF]">
              {/* COMMON HEADER FOR MAIN TABS */}
              <LoanHeader data={loanData} />

              {/* TAB NAVBAR */}
              <div className="bg-white shadow-sm overflow-hidden rounded-t-md border border-gray-100">
                <div className="flex border-b border-gray-100">
                  {tabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-6 py-4 text-sm font-bold transition-all relative
                      ${activeTab === tab
                          ? "text-[#0089CF] bg-white translate-y-[1px]"
                          : "text-gray-400 hover:text-gray-600 bg-gray-50/50"
                        }`}
                    >
                      {tab}
                      {activeTab === tab && (
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#0089CF] rounded-t-full" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* TAB CONTENT */}
            <div className="space-y-4">
              {activeTab === "Dashboard" && (
                <>
                  <LoanInformations loanData={loanData} />
                  <CollectionsTable />
                </>
              )}
              {activeTab === "Detailed Loan Info" && (
                <DetailedLoanInfoTab loanData={loanData} />
              )}

              {activeTab === "Repayments" && <RepaymentSchedule />}
              {activeTab === "Statement" && <LoanStatement customer_name_prop={d?.customer_name} />}
              {activeTab === "Documents" && <Documents data={d?.documents} />}
              {activeTab === "BRE Criteria" && (<CriteriaMatch data={d?.disbursements} />)}
            </div>
          </div>

          {/* RIGHT COLUMN: Activity & Extras */}
          <div className="space-y-4 max-h-[calc(100vh-24px)] overflow-y-auto pr-1 scroll-container">
            {/* RIGHT COLUMN — FIXED WIDTH */}
            <Tabs value={activeRightTab} onValueChange={setActiveRightTab}>
              <TabsList className="flex items-center gap-2 px-2 pt-2 border-b rounded-t-md sticky top-0 z-10 bg-white">
                <TabsTrigger
                  value="attachment"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-b-blue-600 data-[state=active]:bg-transparent px-4"
                >
                  <FileText className="size-4 " />
                  Attachment
                </TabsTrigger>
                <TabsTrigger
                  value="timeline"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-b-blue-600 data-[state=active]:bg-transparent px-4"
                >
                  <Clock className="size-4" />
                  Timeline
                </TabsTrigger>
                <TabsTrigger
                  value="criteria"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-b-blue-600 data-[state=active]:bg-transparent px-4"
                >
                  <HelpCircle className="size-4" />
                  Criteria Match
                </TabsTrigger>
              </TabsList>

              <TabsContent value="attachment" className="p-2 bg-white border-b rounded-b-md" >
                <div className="space-y-3 ">
                  <div className="bg-red-50 rounded-lg p-3 flex items-start gap-3">
                    <FileText className="size-5 text-red-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm">Customer KYC Document</p>
                      <p className="text-xs text-gray-600">May 24 • 1.72 MB</p>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 flex items-start gap-3">
                    <FileText className="size-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm">CIBIL History</p>
                      <p className="text-xs text-gray-600">May 24 • 1.22.28 KB</p>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 flex items-start gap-3">
                    <FileText className="size-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm">Loan History</p>
                      <p className="text-xs text-gray-600">May 24 • 1.22.28 KB</p>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded-lg p-3 flex items-start gap-3">
                    <FileText className="size-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm">Payment Schedule</p>
                      <p className="text-xs text-gray-600">May 24 • 1.22.28 KB</p>
                    </div>
                  </div>
                  <Button variant="link" className="w-full text-blue-600">
                    <Download className="size-4 mr-2" />
                    Download All
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="timeline" className="p-4 bg-white border-b rounded-b-md">
                <div className="bg-white">
                  <div className="relative pl-6 pb-4 border-l-2 border-gray-200">
                    <div className="absolute left-0 top-0 -translate-x-1/2 size-3 rounded-full bg-green-600" />
                    <p className="text-sm">Application Submitted</p>
                    <p className="text-xs text-gray-600">2025-12-23 14:15:00</p>
                  </div>
                  <div className="relative pl-6 pb-4 border-l-2 border-gray-200">
                    <div className="absolute left-0 top-0 -translate-x-1/2 size-3 rounded-full bg-green-600" />
                    <p className="text-sm">KYC Verification Completed</p>
                    <p className="text-xs text-gray-600">2025-12-23 14:20:00</p>
                  </div>
                  <div className="relative pl-6 pb-4 border-l-2 border-gray-200">
                    <div className="absolute left-0 top-0 -translate-x-1/2 size-3 rounded-full bg-green-600" />
                    <p className="text-sm">CIBIL Report Fetched</p>
                    <p className="text-xs text-gray-600">2025-12-23 14:25:00</p>
                  </div>
                  <div className="relative pl-6 pb-4 border-l-2 border-gray-200">
                    <div className="absolute left-0 top-0 -translate-x-1/2 size-3 rounded-full bg-green-600" />
                    <p className="text-sm">BRE Evaluation Completed</p>
                    <p className="text-xs text-gray-600">2025-12-23 14:32:45</p>
                  </div>
                  <div className="relative pl-6">
                    <div className="absolute left-0 top-0 -translate-x-1/2 size-3 rounded-full bg-blue-600" />
                    <p className="text-sm">Pending Approval</p>
                    <p className="text-xs text-gray-600">Current Status</p>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="criteria" className="p-0">
                <div className="max-h-[800px] overflow-y-auto scroll-container">
                  <div className="bg-white rounded-b-md p-2">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                      <p className="text-sm text-blue-900">
                        <strong>View detailed Business Rule Engine evaluation results for this loan application.</strong>
                      </p>
                    </div>

                    {/* BRE Summary */}
                    <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm">Overall Decision</span>
                        <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">
                          Approved
                        </Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div className="text-center">
                          <p className="text-gray-600">Total</p>
                          <p className="text-lg">{auditData.length}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-green-600">Passed</p>
                          <p className="text-lg text-green-600">{PassedRules}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-red-600">Failed</p>
                          <p className="text-lg text-red-600">{FailedRules}</p>
                        </div>
                      </div>
                    </div>

                    {/* Rule Categories Status */}
                    <div className="space-y-2 mb-2">
                      <h4 className="text-sm font-medium mb-3">Components Evaluated</h4>

                      {auditData.slice(0, 4).map((rule: any, index: number) => {
                        const isPassed = rule.result === 'Pass';
                        const bgColor = isPassed ? 'bg-green-50' : 'bg-red-50';
                        const borderColor = isPassed ? 'border-green-200' : 'border-red-200';
                        const dotColor = isPassed ? 'bg-green-600' : 'bg-red-600';
                        const badgeBg = isPassed ? 'bg-green-100' : 'bg-red-100';
                        const badgeText = isPassed ? 'text-green-800' : 'text-red-800';
                        const badgeBorder = isPassed ? 'border-green-200' : 'border-red-200';

                        return (
                          <div key={index} className={`${bgColor} border ${borderColor} rounded-lg p-3`}>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <div className={`size-2 rounded-full ${dotColor}`}></div>
                                <span className="text-sm">{rule.ruleName || rule.name || `Rule ${index + 1}`}</span>
                              </div>
                              <Badge variant="default" className={`${badgeBg} ${badgeText} ${badgeBorder} text-xs`}>
                                {isPassed ? 'Passed' : 'Failed'}
                              </Badge>
                            </div>
                            {!isPassed && (
                              <div className="ml-4 mt-2 text-xs text-red-900 bg-red-100 rounded px-2 py-1">
                                <strong>Reason:</strong> Expected {rule?.expectedValue}, Got {rule?.actualValue}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => {
                        setActiveTab("BRE Criteria");
                      }}
                    >
                      View Full BRE Evaluation (Optional)
                    </Button>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
            <Payments />
          </div>
        </div>
      </div>

    </div>
  );
}

export default LoanDetails;
