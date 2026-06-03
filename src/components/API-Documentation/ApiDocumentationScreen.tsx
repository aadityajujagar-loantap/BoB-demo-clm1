import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Copy,
  Check,
  FileText,
  Database,
  User,
  Download,
  BookOpen,
  KeyRound,
  ShieldCheck,
  Server,
  Gauge,
  AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { useGetApiDocQuery } from '@/redux/features/disbursement/disbursementApi';

export function ApiDocumentationScreen() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    toast.success('Code copied to clipboard');
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const ApiSection = ({
    title,
    description,
    method,
    endpoint,
    icon: Icon,
    requestExample,
    responseExample,
    parameters,
  }: {
    title: string;
    description: string;
    method: string;
    endpoint: string;
    icon: React.ElementType;
    requestExample: string;
    responseExample: string;
    parameters: Array<{ name: string; type: string; required: boolean; description: string }>;
  }) => {
    const getMethodColor = (method: string) => {
      switch (method.toUpperCase()) {
        case 'POST': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
        case 'GET': return 'bg-blue-100 text-blue-700 border-blue-200';
        case 'PUT': return 'bg-amber-100 text-amber-700 border-amber-200';
        case 'DELETE': return 'bg-red-100 text-red-700 border-red-200';
        default: return 'bg-slate-100 text-slate-700 border-slate-200';
      }
    };

    const CodePanel = ({
      label,
      value,
      copyId,
    }: {
      label: string;
      value: string;
      copyId: string;
    }) => (
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-950 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-300">{label}</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 text-slate-300 hover:bg-slate-800 hover:text-white"
            onClick={() => copyToClipboard(value, copyId)}
          >
            {copiedCode === copyId ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
          </Button>
        </div>
        <pre className="max-h-[420px] overflow-auto p-4 text-xs leading-5 text-slate-100">
          <code>{value || '{\n  "status": "loading"\n}'}</code>
        </pre>
      </div>
    );

    return (
      <Card className="overflow-hidden border-slate-200 shadow-sm">
        <CardHeader className="border-b border-slate-100 bg-white px-5 py-4">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-3">
              <div className="rounded-lg border border-blue-100 bg-blue-50 p-2">
                <Icon className="h-6 w-6 text-[#0A4DA2]" />
              </div>
              <div className="space-y-1">
                <CardTitle className="text-xl font-semibold text-slate-950">{title}</CardTitle>
                <CardDescription className="max-w-4xl text-sm leading-6 text-slate-600">
                  {description}
                </CardDescription>
              </div>
            </div>
            <Badge variant="outline" className="w-fit border-slate-200 bg-slate-50 text-slate-600">
              JSON
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-5">
          <section className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Endpoint
            </div>
            <div className="flex flex-col gap-3 rounded-md border border-slate-200 bg-white p-3 lg:flex-row lg:items-center">
              <Badge variant="outline" className={getMethodColor(method)}>{method}</Badge>
              <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-sm text-slate-800">
                {endpoint}
              </code>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => copyToClipboard(endpoint, `endpoint-${title}`)}
              >
                {copiedCode === `endpoint-${title}` ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                Copy
              </Button>
            </div>
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Request Parameters</h3>
                <p className="text-xs text-slate-500">Fields expected by this endpoint.</p>
              </div>
              <Badge variant="outline" className="border-blue-100 bg-blue-50 text-blue-700">
                {parameters.filter((param) => param.required).length} required
              </Badge>
            </div>
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <div className="grid grid-cols-[1.4fr_0.8fr_0.8fr_2fr] bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <span>Name</span>
                <span>Type</span>
                <span>Required</span>
                <span>Description</span>
              </div>
              {parameters.map((param) => (
                <div
                  key={param.name}
                  className="grid grid-cols-[1.4fr_0.8fr_0.8fr_2fr] gap-3 border-t border-slate-100 px-4 py-3 text-sm"
                >
                  <code className="font-medium text-[#0A4DA2]">{param.name}</code>
                  <span className="text-slate-700">{param.type}</span>
                  <span>
                    {param.required ? (
                      <Badge variant="outline" className="border-red-100 bg-red-50 text-red-700">Required</Badge>
                    ) : (
                      <Badge variant="outline" className="border-slate-200 bg-slate-50 text-slate-500">Optional</Badge>
                    )}
                  </span>
                  <span className="leading-6 text-slate-600">{param.description}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-4 xl:grid-cols-2">
            <CodePanel
              label="Request Example"
              value={requestExample}
              copyId={`request-${title}`}
            />
            <CodePanel
              label="Response Example"
              value={responseExample}
              copyId={`response-${title}`}
            />
          </section>
        </CardContent>
      </Card>
    );
  };

  const { data, isLoading, error } = useGetApiDocQuery();
  const apiHealthLabel = isLoading ? 'Loading schema' : error ? 'Schema fallback' : 'Schema loaded';

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-5">
      <div className="mx-auto max-w-7xl space-y-6">
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-[#0A4DA2] px-6 py-6 text-white">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <Badge className="border-white/20 bg-white/10 text-white hover:bg-white/10">
                Partner Integration Guide
              </Badge>
              <div>
                <h2 className="text-3xl font-semibold tracking-normal">API Documentation</h2>
                <p className="mt-2 text-sm leading-6 text-blue-50">
                  Production-ready specifications for NBFC lead capture, document collection,
                  and CIF or loan account creation workflows.
                </p>
              </div>
            </div>
            <Button
              className="w-fit gap-2 bg-white text-[#0A4DA2] hover:bg-blue-50"
              onClick={() => toast.success('Downloading Postman collection...')}
            >
            <Download className="h-4 w-4 mr-2" />
            Postman Collection
          </Button>
          </div>
        </div>
        <div className="grid gap-px bg-slate-200 md:grid-cols-4">
          {[
            { label: 'Total APIs', value: '3', Icon: BookOpen },
            { label: 'Authentication', value: 'OAuth 2.0', Icon: KeyRound },
            { label: 'API Version', value: 'v1.0', Icon: Server },
            { label: 'Schema Status', value: apiHealthLabel, Icon: ShieldCheck },
          ].map(({ label, value, Icon }) => (
            <div key={label} className="bg-white p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#0A4DA2]">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <p className="mt-1 text-xl font-semibold text-slate-950">{value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-blue-100 bg-white shadow-sm p-4">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-50 p-2 text-[#0A4DA2]">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg text-slate-950">Authentication</CardTitle>
                <CardDescription>Send a bearer token with every API request.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm leading-6 text-slate-600">
              All partner requests are authorized through OAuth 2.0. Include the access token
              in the `Authorization` header and rotate credentials through the partner admin flow.
            </div>
            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <code className="text-sm text-[#0A4DA2]">Authorization: Bearer YOUR_ACCESS_TOKEN</code>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white shadow-sm p-4">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                <Gauge className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg text-slate-950">Operating Limits</CardTitle>
                <CardDescription>Current partner gateway defaults.</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm text-slate-600">
            <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
              <span>Rate limit</span>
              <strong className="text-slate-950">10000 requests/min</strong>
            </div>
            <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
              <span>Max payload</span>
              <strong className="text-slate-950">10 MB</strong>
            </div>
            <div className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
              <span>Document size</span>
              <strong className="text-slate-950">5 MB each</strong>
            </div>
        </CardContent>
      </Card>
      </section>

      {/* API Tabs */}
      <Tabs defaultValue="lead" className="space-y-6">
        <TabsList className="grid h-auto w-full grid-cols-1 rounded-lg border border-slate-200 bg-slate-50/50 p-1.5 shadow-sm md:grid-cols-3">
          <TabsTrigger
            value="lead"
            className="rounded-md py-2.5 text-slate-600 transition-all hover:bg-white hover:text-slate-900 data-[state=active]:bg-[#0A4DA2] data-[state=active]:text-white data-[state=active]:shadow-sm font-semibold"
          >
            Lead Data Collection
          </TabsTrigger>
          <TabsTrigger
            value="document"
            className="rounded-md py-2.5 text-slate-600 transition-all hover:bg-white hover:text-slate-900 data-[state=active]:bg-[#0A4DA2] data-[state=active]:text-white data-[state=active]:shadow-sm font-semibold"
          >
            Document Collection
          </TabsTrigger>
          <TabsTrigger
            value="cif"
            className="rounded-md py-2.5 text-slate-600 transition-all hover:bg-white hover:text-slate-900 data-[state=active]:bg-[#0A4DA2] data-[state=active]:text-white data-[state=active]:shadow-sm font-semibold"
          >
            CIF & Loan A/c Creation
          </TabsTrigger>
        </TabsList>

        {/* Lead Data Collection API */}
        <TabsContent value="lead" className="space-y-6">
          <ApiSection
            title="Lead Data Collection API"
            description="This API collects lead data for BRE evaluation and customer onboarding. All collected data will be processed through the Business Rules Engine (BRE) and used for creating customer profiles in the Co-lending Module 1 system."
            method="POST"
            endpoint="https://api.colending.com/v1/nbfc/leads"
            icon={User}
            parameters={[
              {
                name: 'nbfc_partner_id',
                type: 'string',
                required: true,
                description: 'Unique identifier for the NBFC partner',
              },
              {
                name: 'lead_data',
                type: 'object',
                required: true,
                description: 'Complete lead information including personal, financial, and KYC details',
              },
              {
                name: 'lead_data.personal_info',
                type: 'object',
                required: true,
                description: 'Personal information: name, DOB, PAN, mobile, email, address',
              },
              {
                name: 'lead_data.financial_info',
                type: 'object',
                required: true,
                description: 'Financial details: monthly income, employment type, company name, salary account',
              },
              {
                name: 'lead_data.loan_request',
                type: 'object',
                required: true,
                description: 'Loan requirements: amount, tenure, purpose',
              },
              {
                name: 'lead_data.bureau_consent',
                type: 'boolean',
                required: true,
                description: 'Customer consent for bureau check',
              },
            ]}
            requestExample={
              data?.data.request
                ? JSON.stringify(data.data.request, null, 2)
                : ""
            }

            responseExample={
              data?.data.response
                ? JSON.stringify(data.data.response, null, 2)
                : ""
            }
          />
        </TabsContent>

        {/* Document Collection API */}
        <TabsContent value="document" className="space-y-6">
          <ApiSection
            title="Document Collection API"
            description="This API enables collection and storage of borrower and loan-related documents. Supports multiple document types including KYC documents, income proofs, bank statements, and loan agreements. All documents are encrypted and stored securely."
            method="POST"
            endpoint="https://api.colending.com/v1/nbfc/documents"
            icon={FileText}
            parameters={[
              {
                name: 'nbfc_partner_id',
                type: 'string',
                required: true,
                description: 'Unique identifier for the NBFC partner',
              },
              {
                name: 'application_number',
                type: 'string',
                required: true,
                description: 'Application number from lead data collection',
              },
              {
                name: 'borrower_id',
                type: 'string',
                required: true,
                description: 'Borrower unique identifier',
              },
              {
                name: 'documents',
                type: 'array',
                required: true,
                description: 'Array of document objects with metadata',
              },
              {
                name: 'documents[].document_type',
                type: 'string',
                required: true,
                description: 'Type: pan_card, aadhaar_front, aadhaar_back, bank_statement, salary_slip, etc.',
              },
              {
                name: 'documents[].file_base64',
                type: 'string',
                required: true,
                description: 'Base64 encoded document file (PDF, JPG, PNG)',
              },
              {
                name: 'documents[].file_name',
                type: 'string',
                required: true,
                description: 'Original filename with extension',
              },
              {
                name: 'documents[].file_size',
                type: 'number',
                required: true,
                description: 'File size in bytes (max 5MB per document)',
              },
            ]}
            requestExample={`{
  "nbfc_partner_id": "NBFC-12345",
  "application_number": "APP-2024-001234",
  "borrower_id": "BORR-2024-001234",
  "documents": [
    {
      "document_type": "pan_card",
      "document_category": "kyc",
      "file_base64": "JVBERi0xLjQKJeLjz9MKMSAwIG9iago8PAovVHlwZSAvQ2F0YWxvZwovUGFnZXMgMiAwIFI...",
      "file_name": "pan_card.pdf",
      "file_size": 245678,
      "mime_type": "application/pdf"
    },
    {
      "document_type": "aadhaar_front",
      "document_category": "kyc",
      "file_base64": "/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDA...",
      "file_name": "aadhaar_front.jpg",
      "file_size": 312456,
      "mime_type": "image/jpeg"
    },
    {
      "document_type": "bank_statement",
      "document_category": "financial",
      "file_base64": "JVBERi0xLjQKJeLjz9MKMSAwIG9iago...",
      "file_name": "bank_statement_6months.pdf",
      "file_size": 1024567,
      "mime_type": "application/pdf",
      "statement_period": {
        "from_date": "2024-05-01",
        "to_date": "2024-10-31"
      }
    },
    {
      "document_type": "salary_slip",
      "document_category": "income_proof",
      "file_base64": "JVBERi0xLjQKJeLjz9MKMSAwIG9iago...",
      "file_name": "salary_slip_oct2024.pdf",
      "file_size": 156789,
      "mime_type": "application/pdf",
      "month": "2024-10"
    }
  ]
}`}
            responseExample={`{
  "status": "success",
  "message": "Documents uploaded successfully",
  "data": {
    "application_number": "APP-2024-001234",
    "borrower_id": "BORR-2024-001234",
    "upload_batch_id": "BATCH-2024-001234",
    "documents_processed": [
      {
        "document_id": "DOC-2024-001234-001",
        "document_type": "pan_card",
        "status": "verified",
        "verification_details": {
          "pan_number": "ABCDE1234F",
          "name_on_pan": "RAJESH KUMAR SHARMA",
          "verified_at": "2025-11-24T10:32:15Z"
        }
      },
      {
        "document_id": "DOC-2024-001234-002",
        "document_type": "aadhaar_front",
        "status": "verified",
        "verification_details": {
          "aadhaar_masked": "XXXX-XXXX-1234",
          "name_on_aadhaar": "Rajesh Kumar Sharma",
          "verified_at": "2025-11-24T10:32:18Z"
        }
      },
      {
        "document_id": "DOC-2024-001234-003",
        "document_type": "bank_statement",
        "status": "processing",
        "message": "Bank statement analysis in progress"
      },
      {
        "document_id": "DOC-2024-001234-004",
        "document_type": "salary_slip",
        "status": "verified",
        "verification_details": {
          "employer_name": "Tech Solutions Pvt Ltd",
          "net_salary": 75000,
          "month": "October 2024",
          "verified_at": "2025-11-24T10:32:20Z"
        }
      }
    ],
    "total_documents": 4,
    "verified_count": 3,
    "pending_count": 1,
    "rejected_count": 0
  },
  "timestamp": "2025-11-24T10:32:00Z"
}`}
          />
        </TabsContent>

        {/* CIF & Loan A/c Creation API */}
        <TabsContent value="cif" className="space-y-6">
          <ApiSection
            title="CIF & Loan Account Creation API"
            description="This API creates Customer Information File (CIF) and Loan Account in the Core Banking System (CBS). It processes all borrower data from NBFC to establish the customer profile and loan account with complete details including repayment schedule, collateral information, and account configurations."
            method="POST"
            endpoint="https://api.colending.com/v1/nbfc/cif-loan-creation"
            icon={Database}
            parameters={[
              {
                name: 'nbfc_partner_id',
                type: 'string',
                required: true,
                description: 'Unique identifier for the NBFC partner',
              },
              {
                name: 'application_number',
                type: 'string',
                required: true,
                description: 'Application number from approved loan',
              },
              {
                name: 'cif_data',
                type: 'object',
                required: true,
                description: 'Customer information file data',
              },
              {
                name: 'loan_account_data',
                type: 'object',
                required: true,
                description: 'Loan account setup details',
              },
              {
                name: 'loan_account_data.sanctioned_amount',
                type: 'number',
                required: true,
                description: 'Final sanctioned loan amount',
              },
              {
                name: 'loan_account_data.tenure_months',
                type: 'number',
                required: true,
                description: 'Loan tenure in months',
              },
              {
                name: 'loan_account_data.interest_rate',
                type: 'number',
                required: true,
                description: 'Annual interest rate (percentage)',
              },
              {
                name: 'loan_account_data.disbursement_details',
                type: 'object',
                required: true,
                description: 'Bank account details for disbursement',
              },
            ]}
            requestExample={`{
  "nbfc_partner_id": "NBFC-12345",
  "application_number": "APP-2024-001234",
  "cif_data": {
    "customer_type": "individual",
    "personal_details": {
      "full_name": "Rajesh Kumar Sharma",
      "father_name": "Ramesh Kumar Sharma",
      "date_of_birth": "1990-05-15",
      "gender": "male",
      "marital_status": "married",
      "nationality": "Indian",
      "pan_number": "ABCDE1234F",
      "aadhaar_number": "XXXX-XXXX-1234",
      "mobile": "+919876543210",
      "email": "rajesh.kumar@example.com"
    },
    "address_details": {
      "permanent_address": {
        "line1": "123, MG Road",
        "line2": "Koramangala",
        "city": "Bangalore",
        "state": "Karnataka",
        "pincode": "560034",
        "country": "India"
      },
      "communication_address": {
        "same_as_permanent": true
      }
    },
    "employment_details": {
      "employment_type": "salaried",
      "employer_name": "Tech Solutions Pvt Ltd",
      "designation": "Senior Software Engineer",
      "years_of_employment": 5,
      "monthly_income": 75000,
      "company_address": {
        "line1": "Tech Park, Phase 2",
        "city": "Bangalore",
        "state": "Karnataka",
        "pincode": "560100"
      }
    },
    "bank_details": {
      "primary_account": {
        "account_number": "50100123456789",
        "account_holder_name": "Rajesh Kumar Sharma",
        "bank_name": "HDFC Bank",
        "branch": "Koramangala Branch",
        "ifsc_code": "HDFC0001234"
      }
    }
  },
  "loan_account_data": {
    "product_code": "PL-24M",
    "product_name": "Personal Loan - 24 Months",
    "sanctioned_amount": 500000,
    "tenure_months": 24,
    "interest_rate": 12.50,
    "interest_type": "reducing",
    "repayment_frequency": "monthly",
    "first_emi_date": "2025-01-05",
    "loan_purpose": "home_renovation",
    "processing_fee": 5000,
    "insurance_charges": 2500,
    "disbursement_details": {
      "disbursement_mode": "neft",
      "account_number": "50100123456789",
      "account_holder_name": "Rajesh Kumar Sharma",
      "bank_name": "HDFC Bank",
      "ifsc_code": "HDFC0001234",
      "branch": "Koramangala Branch"
    },
    "repayment_details": {
      "repayment_mode": "enach",
      "emandate_reference": "ENACH-2024-001234",
      "emandate_amount": 25000,
      "debit_account_number": "50100123456789",
      "debit_ifsc_code": "HDFC0001234"
    },
    "collateral_details": {
      "collateral_type": "none",
      "is_secured": false
    }
  }
}`}
            responseExample={`{
  "status": "success",
  "message": "CIF and Loan Account created successfully",
  "data": {
    "cif_number": "CIF-2024-123456",
    "loan_account_number": "LA-2024-123456",
    "application_number": "APP-2024-001234",
    "customer_details": {
      "cif_number": "CIF-2024-123456",
      "customer_name": "Rajesh Kumar Sharma",
      "pan_number": "ABCDE1234F",
      "mobile": "+919876543210",
      "email": "rajesh.kumar@example.com",
      "cif_created_at": "2025-11-24T10:35:00Z"
    },
    "loan_account_details": {
      "loan_account_number": "LA-2024-123456",
      "product_name": "Personal Loan - 24 Months",
      "sanctioned_amount": 500000,
      "net_disbursement_amount": 492500,
      "deductions": {
        "processing_fee": 5000,
        "insurance_charges": 2500,
        "total_deductions": 7500
      },
      "loan_terms": {
        "tenure_months": 24,
        "interest_rate": 12.50,
        "emi_amount": 23591,
        "first_emi_date": "2025-01-05",
        "last_emi_date": "2026-12-05"
      },
      "repayment_schedule": [
        {
          "installment_number": 1,
          "due_date": "2025-01-05",
          "principal": 18341,
          "interest": 5250,
          "emi_amount": 23591,
          "outstanding_balance": 481659
        },
        {
          "installment_number": 2,
          "due_date": "2025-02-05",
          "principal": 18533,
          "interest": 5058,
          "emi_amount": 23591,
          "outstanding_balance": 463126
        }
        // ... more installments
      ],
      "disbursement_status": "pending",
      "disbursement_reference": "DISB-2024-001234",
      "estimated_disbursement_date": "2025-11-25",
      "account_created_at": "2025-11-24T10:35:05Z"
    },
    "emandate_details": {
      "emandate_reference": "ENACH-2024-001234",
      "status": "active",
      "mandate_amount": 25000,
      "start_date": "2025-01-05",
      "end_date": "2026-12-05"
    },
    "next_steps": [
      "Loan agreement generation in progress",
      "E-sign required from borrower",
      "Disbursement will be initiated post e-sign completion"
    ]
  },
  "timestamp": "2025-11-24T10:35:10Z"
}`}
          />
        </TabsContent>
      </Tabs>

      <Card className="border-amber-100 bg-white shadow-sm">
        <CardHeader className="border-b border-amber-100 bg-amber-50/70">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <CardTitle className="text-lg text-amber-950">Implementation Notes</CardTitle>
              <CardDescription className="text-amber-800">
                Partner-side requirements before moving integrations to production.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 p-5 text-sm text-slate-700 md:grid-cols-2">
          {[
            'All API requests must include valid authentication tokens.',
            'Rate limiting is 100 requests per minute per partner.',
            'Maximum payload size is 10 MB per request and 5 MB per document.',
            'All timestamps must be sent in ISO 8601 UTC format.',
            'PII data is encrypted at rest and in transit.',
            'Webhook notifications are available for asynchronous events.',
          ].map((note) => (
            <div key={note} className="flex gap-2 rounded-md border border-slate-100 bg-slate-50 px-3 py-2">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{note}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
