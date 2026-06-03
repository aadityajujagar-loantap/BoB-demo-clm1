import {
    Download,
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '../ui/card';
import { Badge } from "../ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

// Types




import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function CriteriaMatch({ data = [] }: any) {
    const auditData = JSON.parse(data?.bre_audit || '[]');
    
    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.text("BRE Rules Evaluation", 14, 15);
        
        const tableBody = auditData.map((rule: any) => [
            rule.category,
            rule.ruleName,
            String(rule.expectedValue),
            String(rule.actualValue),
            rule.result
        ]);

        autoTable(doc, {
            head: [['Category', 'Rule Name', 'Expected Value', 'Actual Value', 'Result']],
            body: tableBody,
            startY: 20,
        });

        doc.save(`BRE_Evaluation_${new Date().getTime()}.pdf`);
    };

    const exportToExcel = () => {
        const headers = ['Category', 'Rule Name', 'Expected Value', 'Actual Value', 'Result'];
        const csvRows = [headers.join(',')];

        auditData.forEach((rule: any) => {
            const values = [
                `"${rule.category}"`,
                `"${rule.ruleName}"`,
                `"${String(rule.expectedValue).replace(/"/g, '""')}"`,
                `"${String(rule.actualValue).replace(/"/g, '""')}"`,
                `"${rule.result}"`
            ];
            csvRows.push(values.join(','));
        });

        const csvString = csvRows.join('\n');
        const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.setAttribute("href", url);
        link.setAttribute("download", `BRE_Evaluation_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getResultBadge = (result: string) => {
        const variants = {
            Pass: 'default',
            Fail: 'destructive',
            Refer: 'warning',
        };
        return (
            <Badge variant={variants[result as keyof typeof variants] as any}>
                {result}
            </Badge>
        );
    };


    const getRowClassName = (result: string) => {
        if (result === 'Pass') return 'bg-green-50 hover:bg-green-100';
        if (result === 'Fail') return 'bg-red-50 hover:bg-red-100';
        if (result === 'Refer') return 'bg-amber-50 hover:bg-amber-100';
        return '';
    };

    return (
        <div className="">
            <div className="my-auto mx-auto space-y-6">
                {/* Filters & Controls */}
                <Card className='!rounded-none'>
                    <CardHeader >
                        <div className="bg-white">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-gray-900">BRE Rules Evaluation</h3>
                                    <p className="text-sm text-gray-600 mt-1">
                                        {/* {documents.filter(d => d.status === 'uploaded').length} of {documents.length} documents uploaded */}
                                    </p>
                                </div>
                                <div className='flex gap-2'>
                                    <button 
                                        onClick={exportToPDF}
                                        className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span>PDF</span>
                                    </button>
                                    <button 
                                        onClick={exportToExcel}
                                        className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span>Excel</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        {/* <div className="flex items-center justify-between">
                            <CardTitle>BRE Rules Evaluation</CardTitle>
                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm">
                                    <Download className="size-4 mr-2" />
                                    PDF
                                </Button>
                                <Button variant="outline" size="sm">
                                    <Download className="size-4 mr-2" />
                                    Excel
                                </Button>
                            </div>
                        </div> */}
                    </CardHeader>
                    <CardContent >
                        <div className="border overflow-hidden">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Rule Name</TableHead>
                                        <TableHead>Expected Value</TableHead>
                                        <TableHead>Actual Value</TableHead>
                                        <TableHead>Result</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {auditData.map((rule: any, ind: number) => {
                                        // const CategoryIcon = categoryIcons[rule.category];
                                        return (
                                            <TableRow
                                                key={ind}
                                                className={`cursor-pointer ${getRowClassName(rule.result)}`}
                                            >
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        {/* <CategoryIcon className="size-4 text-gray-600" /> */}
                                                        <span>{rule.category}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>{rule.ruleName}</TableCell>
                                                <TableCell className="max-w-[200px] truncate" title={String(rule.expectedValue)}>
                                                    {String(rule.expectedValue)}
                                                </TableCell>
                                                <TableCell className="max-w-[200px] truncate" title={String(rule.actualValue)}>
                                                    {String(rule.actualValue)}
                                                </TableCell>
                                                <TableCell>{getResultBadge(rule.result)}</TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>

                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
