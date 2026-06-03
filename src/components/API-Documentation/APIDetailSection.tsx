import { Code, AlertCircle, ExternalLink, Upload, ChevronDown, ChevronRight } from 'lucide-react';
import { CodeBlock } from './CodeBlock';
import { useState } from 'react';
import { useGetApiDocByTypeQuery } from '@/redux/features/disbursement/disbursementApi';

interface Parameter {
  name: string;
  type: string;
  mandatory: boolean;
  description: string;
  masterReference?: string;
}

interface ErrorCode {
  code: string;
  message: string;
  description: string;
}

interface APIDetail {
  id: string;
  name: string;
  // description: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  parameters: Parameter[];
  requestBody?: any;
  responseBody: any;
  errorCodes: ErrorCode[];
  specialFeatures?: string[];
}

const apiDetails: { [key: string]: APIDetail } = {
  'lead-capture': {
    id: 'lead-capture',
    name: 'lead',
    // description: 'Capture and store customer lead information for follow-up and conversion',
    method: 'POST',
    endpoint: '/api/v1/leads/capture',
    parameters: [
      { name: 'customerName', type: 'string', mandatory: true, description: 'Full name of the customer' },
      { name: 'mobileNumber', type: 'string', mandatory: true, description: 'Customer mobile number (10 digits)' },
      { name: 'emailId', type: 'string', mandatory: true, description: 'Customer email address' },
      { name: 'stateCode', type: 'string', mandatory: true, description: 'State code', masterReference: 'State Master' },
      { name: 'productInterest', type: 'string', mandatory: true, description: 'Product of interest (SAVINGS, LOAN, CREDIT_CARD)' },
      { name: 'employeeCode', type: 'string', mandatory: false, description: 'Referring employee code', masterReference: 'Employee Master' },
      { name: 'source', type: 'string', mandatory: true, description: 'Lead source (WEB, MOBILE, BRANCH, PARTNER)' },
    ],
    requestBody: {
      customerName: 'Amit Singh',
      mobileNumber: '9876543210',
      emailId: 'amit.singh@email.com',
      stateCode: 'MH',
      productInterest: 'SAVINGS',
      employeeCode: 'EMP001',
      source: 'WEB',
    },
    responseBody: {
      status: 'success',
      message: 'Lead captured successfully',
      data: {
        leadId: 'LEAD_2024_001234',
        customerName: 'Amit Singh',
        status: 'NEW',
        createdAt: '2024-12-31T10:30:00Z',
      },
    },
    errorCodes: [
      { code: 'LEAD_001', message: 'Invalid mobile number format', description: 'Mobile number must be 10 digits' },
      { code: 'LEAD_002', message: 'Duplicate lead', description: 'Lead already exists for this mobile number' },
      { code: 'LEAD_003', message: 'Invalid state code', description: 'State code not found in State Master' },
      { code: 'LEAD_004', message: 'Invalid employee code', description: 'Employee code not found in Employee Master' },
    ],
  },
  'document-collection': {
    id: 'document-collection',
    name: 'document',
    // description: 'Upload and manage customer documents for KYC and verification',
    method: 'POST',
    endpoint: '/api/v1/documents/upload',
    parameters: [
      { name: 'leadId', type: 'string', mandatory: true, description: 'Lead identifier from Lead Capture API' },
      { name: 'documentType', type: 'string', mandatory: true, description: 'Document type (PAN, AADHAAR, ADDRESS_PROOF, PHOTO)' },
      { name: 'documentFile', type: 'file', mandatory: true, description: 'Document file (PDF, JPG, PNG)' },
      { name: 'documentNumber', type: 'string', mandatory: true, description: 'Document number (PAN number, Aadhaar number, etc.)' },
    ],
    requestBody: {
      leadId: 'LEAD_2024_001234',
      documentType: 'PAN',
      documentNumber: 'ABCDE1234F',
      documentFile: 'base64EncodedFileContent...',
    },
    responseBody: {
      status: 'success',
      message: 'Document uploaded successfully',
      data: {
        documentId: 'DOC_2024_567890',
        leadId: 'LEAD_2024_001234',
        documentType: 'PAN',
        uploadedAt: '2024-12-31T11:00:00Z',
        verificationStatus: 'PENDING',
      },
    },
    errorCodes: [
      { code: 'DOC_001', message: 'Invalid file format', description: 'Only PDF, JPG, PNG formats are supported' },
      { code: 'DOC_002', message: 'File size exceeded', description: 'Maximum file size is 5MB' },
      { code: 'DOC_003', message: 'Lead not found', description: 'Invalid lead ID provided' },
      { code: 'DOC_004', message: 'Document already uploaded', description: 'This document type is already uploaded for the lead' },
    ],
    specialFeatures: [
      'Supported formats: PDF, JPG, PNG',
      'Maximum file size: 5MB',
      'Automatic virus scanning',
      'OCR-based data extraction',
    ],
  },
  'cif-account': {
    id: 'cif-account',
    name: 'cif',
    // description: 'Create Customer Information File (CIF) and open a new bank account',
    method: 'POST',
    endpoint: '/api/v1/account/create',
    parameters: [
      { name: 'leadId', type: 'string', mandatory: true, description: 'Lead identifier from Lead Capture API' },
      { name: 'accountType', type: 'string', mandatory: true, description: 'Account type (SAVINGS, CURRENT, SALARY)' },
      { name: 'branchCode', type: 'string', mandatory: true, description: 'Branch code for account opening' },
      { name: 'initialDeposit', type: 'number', mandatory: true, description: 'Initial deposit amount' },
      { name: 'nomineeDetails', type: 'object', mandatory: false, description: 'Nominee information' },
    ],
    requestBody: {
      leadId: 'LEAD_2024_001234',
      accountType: 'SAVINGS',
      branchCode: 'BR001',
      initialDeposit: 10000,
      nomineeDetails: {
        nomineeName: 'Sunita Singh',
        relationship: 'SPOUSE',
        nomineeAge: 32,
      },
    },
    responseBody: {
      status: 'success',
      message: 'Account created successfully',
      data: {
        cifNumber: 'CIF_2024_987654',
        accountNumber: '1234567890123456',
        accountType: 'SAVINGS',
        branchCode: 'BR001',
        status: 'ACTIVE',
        createdAt: '2024-12-31T12:00:00Z',
      },
    },
    errorCodes: [
      { code: 'ACC_001', message: 'KYC incomplete', description: 'All required documents must be verified' },
      { code: 'ACC_002', message: 'Insufficient initial deposit', description: 'Minimum deposit of ₹1000 required' },
      { code: 'ACC_003', message: 'Invalid branch code', description: 'Branch code not found' },
      { code: 'ACC_004', message: 'Duplicate account', description: 'Customer already has an account of this type' },
    ],
  },
};

export function APIDetailSection({ apiId }: { apiId: string }) {
  const api = apiDetails[apiId];

  const {
  data:apiDocData,
  isLoading,
  isError,
} = useGetApiDocByTypeQuery(api.name, {
  skip: !api.name,
  refetchOnMountOrArgChange: true,
});

const apiDoc = apiDocData?.success ? apiDocData?.data : null;

const requestBody = apiDoc?.request ?? null;
const responseBody = apiDoc?.response ?? null;


  // if(isError) {
  //   return <div>Error loading API documentation.</div>;
  // }
  // console.log("API DOC DETAILS", data);

  if (!api) {
    return <div>API not found</div>;
  }

  const methodColors = {
    GET: 'bg-green-100 text-green-700',
    POST: 'bg-blue-100 text-blue-700',
    PUT: 'bg-orange-100 text-orange-700',
    DELETE: 'bg-red-100 text-red-700',
  };

  const [showParameters, setShowParameters] = useState(false);
  const [showRequestBody, setShowRequestBody] = useState(true);
  const [showResponseBody, setShowResponseBody] = useState(true);
  const [showErrorCodes, setShowErrorCodes] = useState(true);

  return (
    <div className='space-y-2'>
      {/* <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Code className="w-5 h-5 text-blue-600" />
          </div>
          <h1 className="text-gray-900">{api.name}</h1>
        </div>
        <p className="text-gray-600">{api.description}</p>
      </div> */}

      {/* Endpoint Info */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Endpoint</h3>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 ${methodColors[api.method]} rounded text-sm font-semibold`}>
            {api.method}
          </span>
          <code className="flex-1 bg-gray-50 px-4 py-2 rounded border border-gray-200 text-sm">
            {apiDocData?.endpoint || api.endpoint}
          </code>
        </div>
      </div>

      {/* Special Features for Document Collection */}
      {api.specialFeatures && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Upload className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">Document Upload Requirements</h4>
              <ul className="space-y-1">
                {api.specialFeatures.map((feature, index) => (
                  <li key={index} className="text-sm text-blue-800">• {feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Parameters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Request Parameters</h3>
          <button
            onClick={() => setShowParameters(!showParameters)}
            className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:text-blue-700 border border-blue-300 rounded-lg hover:bg-blue-50 transition-colors"
          >
            {showParameters ? (
              <>
                <ChevronDown className="w-4 h-4" />
                Hide Parameters
              </>
            ) : (
              <>
                <ChevronRight className="w-4 h-4" />
                View Parameters
              </>
            )}
          </button>
        </div>

        {showParameters && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Field Name</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Type</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Required</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Description</th>
                  <th className="text-left py-3 px-4 text-sm text-gray-600">Master Reference</th>
                </tr>
              </thead>
              <tbody>
                {api.parameters.map((param, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <code className="text-sm text-blue-600">{param.name}</code>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                        {param.type}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex px-2 py-1 rounded text-xs ${param.mandatory
                            ? 'bg-red-50 text-red-700'
                            : 'bg-gray-100 text-gray-600'
                          }`}
                      >
                        {param.mandatory ? 'Required' : 'Optional'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{param.description}</td>
                    <td className="py-3 px-4">
                      {param.masterReference ? (
                        <span className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700">
                          <ExternalLink className="w-3 h-3" />
                          {param.masterReference}
                        </span>
                      ) : (
                        <span className="text-xs text-gray-400">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Request Body */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 mb-4">Request Body Example</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={() => setShowRequestBody(!showRequestBody)}
          >
            {showRequestBody ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
        {showRequestBody && (
          <CodeBlock code={JSON.stringify(apiDocData?.request, null, 2)} />
        )}

      </div>

      {/* Response Body */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 mb-4">Response Example</h3>
          <button
            className="text-gray-500 hover:text-gray-700"
            onClick={() => setShowResponseBody(!showResponseBody)}
          >
            {showResponseBody ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
        {showResponseBody && (
          <CodeBlock code={JSON.stringify(apiDocData?.response, null, 2)} />
        )}

      </div>

      {/* Error Codes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <AlertCircle className="w-5 h-5 text-orange-600" />
          <h3 className="font-semibold text-gray-900">Error Codes</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm text-gray-600">Code</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Message</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Description</th>
              </tr>
            </thead>
            <tbody>
              {api.errorCodes.map((error, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <code className="text-sm text-red-600 bg-red-50 px-2 py-1 rounded">
                      {error.code}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-900">{error.message}</td>
                  <td className="py-3 px-4 text-sm text-gray-600">{error.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Try It Out Button */}
      {/* <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <button className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold">
          Try It Out
        </button>
        <p className="text-xs text-gray-500 text-center mt-2">
          Test this API endpoint with sample data in our interactive sandbox
        </p>
      </div> */}
    </div>
  );
}