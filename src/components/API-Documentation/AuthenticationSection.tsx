import { Server, Key, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { CodeBlock } from './CodeBlock';

export function AuthenticationSection() {
  const protocolSpecs = [
    { parameter: 'Protocol', specification: 'HTTPS', notes: 'HTTP not allowed' },
    { parameter: 'TLS Version', specification: 'TLS 1.2 or higher', notes: 'TLS 1.0/1.1 deprecated' },
    { parameter: 'Data Format', specification: 'JSON (application/json)', notes: 'UTF-8 encoding mandatory' },
    { parameter: 'Character Encoding', specification: 'UTF-8', notes: 'All text data' },
    { parameter: 'Date Format', specification: 'ISO 8601 (YYYY-MM-DD)', notes: 'UTC timezone preferred' },
    { parameter: 'Timestamp Format', specification: 'ISO 8601 (YYYY-MM-DDTHH:mm:ssZ)', notes: 'Include timezone' },
    { parameter: 'Currency Format', specification: 'Decimal with 2 places', notes: 'INR unless specified' },
    { parameter: 'Compression', specification: 'gzip (optional)', notes: 'Accept-Encoding header' },
  ];

  const successCodes = [
    { code: '200', description: 'OK (GET success)' },
    { code: '201', description: 'Created (POST success)' },
    { code: '202', description: 'Accepted (async processing)' },
    { code: '204', description: 'No Content (DELETE success)' },
  ];

  const clientErrorCodes = [
    { code: '400', description: 'Bad Request (invalid data)' },
    { code: '401', description: 'Unauthorized (auth failed)' },
    { code: '403', description: 'Forbidden (no permission)' },
    { code: '404', description: 'Not Found (resource missing)' },
    { code: '409', description: 'Conflict (duplicate data)' },
    { code: '422', description: 'Unprocessable (validation)' },
    { code: '429', description: 'Too Many Requests (rate limit)' },
  ];

  const serverErrorCodes = [
    { code: '500', description: 'Internal Server Error' },
    { code: '502', description: 'Bad Gateway' },
    { code: '503', description: 'Service Unavailable' },
  ];

  const mandatoryHeaders = {
    'Content-Type': 'application/json',
    'client-id': '<Unique-Client-ID>',
    'client-secret': '<Client-Secret-Key>',
  };

  return (
    <div className="space-y-2">
      {/* <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Key className="w-5 h-5 text-blue-600" />
          </div>
          <h2 className="text-gray-900">Authentication & Security</h2>
        </div>
        <p className="text-gray-600">
          Secure API access using OAuth 2.0 / JWT token-based authentication with Client ID and Client Secret
        </p>
      </div> */}

      {/* Communication Standards */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">API Communication Standards</h3>
        </div>
        <p className="text-gray-600 mb-4">
          All API communications follow REST principles with JSON as the standard data interchange format. 
          The APIs are designed to support HTTPS protocol exclusively.
        </p>

        <h4 className="font-semibold text-gray-900 mb-3">Protocol Specifications</h4>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm text-gray-600">Parameter</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Specification</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Notes</th>
              </tr>
            </thead>
            <tbody>
              {protocolSpecs.map((spec, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-sm font-semibold text-gray-900">{spec.parameter}</td>
                  <td className="py-3 px-4">
                    <code className="text-sm bg-gray-50 px-2 py-1 rounded text-blue-600">
                      {spec.specification}
                    </code>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{spec.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* HTTP Status Codes */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">HTTP Status Codes</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Success Codes */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <h4 className="font-semibold text-gray-900">Success Codes</h4>
            </div>
            <div className="space-y-2">
              {successCodes.map((code, index) => (
                <div key={index} className="flex gap-3 p-2 bg-green-50 rounded border border-green-100">
                  <span className="font-semibold text-green-700 min-w-[3rem]">{code.code}</span>
                  <span className="text-sm text-green-800">{code.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Client Error Codes */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-orange-600" />
              <h4 className="font-semibold text-gray-900">Client Error Codes</h4>
            </div>
            <div className="space-y-2">
              {clientErrorCodes.map((code, index) => (
                <div key={index} className="flex gap-3 p-2 bg-orange-50 rounded border border-orange-100">
                  <span className="font-semibold text-orange-700 min-w-[3rem]">{code.code}</span>
                  <span className="text-sm text-orange-800">{code.description}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Server Error Codes */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-red-600" />
              <h4 className="font-semibold text-gray-900">Server Error Codes</h4>
            </div>
            <div className="space-y-2">
              {serverErrorCodes.map((code, index) => (
                <div key={index} className="flex gap-3 p-2 bg-red-50 rounded border border-red-100">
                  <span className="font-semibold text-red-700 min-w-[3rem]">{code.code}</span>
                  <span className="text-sm text-red-800">{code.description}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Authentication Method */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">API Authentication</h3>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-gray-600 mb-3">
              API Authentication via <span className="font-semibold text-gray-900">Client ID & Client Secret</span>
            </p>
            <p className="text-gray-600">
              Token-based authentication using <span className="font-semibold text-gray-900">OAuth 2.0 / JWT</span>
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Mandatory Headers</h4>
            <CodeBlock code={JSON.stringify(mandatoryHeaders, null, 2)} />
          </div>
        </div>
      </div>
    </div>
  );
}
