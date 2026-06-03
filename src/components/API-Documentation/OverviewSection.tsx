import { useGetApiDocByTypeQuery } from '@/redux/features/disbursement/disbursementApi';
import { Server, Key, Info } from 'lucide-react';
import { useState } from 'react';

export function OverviewSection() {
  const [environment, setEnvironment] = useState<'uat' | 'prod'>('uat');

  const baseUrls = {
    uat: 'https://api-uat.bankingplatform.com',
    prod: 'https://api.bankingplatform.com',
  };

  const headers = [
    {
      name: 'Authorization',
      type: 'string',
      description: 'Bearer token for API authentication',
      example: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
      required: true,
    },
    {
      name: 'X-Request-ID',
      type: 'string',
      description: 'Unique identifier for request tracking',
      example: 'req_123456789',
      required: true,
    },
    {
      name: 'X-Channel-ID',
      type: 'string',
      description: 'Channel identifier (WEB, MOBILE, PARTNER)',
      example: 'WEB',
      required: true,
    },
    {
      name: 'Content-Type',
      type: 'string',
      description: 'Request content type',
      example: 'application/json',
      required: true,
    },
  ];


    const {
    data:apiDocData,
    isLoading,
    isError,
  } = useGetApiDocByTypeQuery(environment, {
    skip: !environment,
    refetchOnMountOrArgChange: true,
  });
  
  // console.log("API DOC DATA", apiDocData);
  // const apiDoc = apiDocData?.success ? apiDocData?.data : null;
  // console.log("API DOC FETCHED", apiDoc?.data?.endpoint);

  return (
    <div className="space-y-2">
      {/* <div>
        <h1 className="text-gray-900 mb-2">API Overview</h1>
        <p className="text-gray-600">
          Welcome to the Banking Platform API documentation. This platform provides comprehensive APIs
          for lead capture, document collection, and account creation workflows.
        </p>
      </div> */}

      {/* Base URL Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Base URL</h3>
        </div>

        <div className="mb-4">
          <label className="text-sm text-gray-600 mb-2 block">Environment</label>
          <div className="flex gap-2">
            <button
              onClick={() => setEnvironment('uat')}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                environment === 'uat'
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              UAT
            </button>
            <button
              onClick={() => setEnvironment('prod')}
              className={`px-4 py-2 rounded-lg border transition-colors ${
                environment === 'prod'
                  ? 'bg-blue-50 border-blue-500 text-blue-700'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              PRODUCTION
            </button>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <code className="text-sm text-gray-900">{apiDocData?.endpoint}</code>
        </div>
      </div>

      {/* Authentication Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Key className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-gray-900">Authentication</h3>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 flex gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-blue-900">
              All API requests require Bearer Token authentication. Include the token in the
              Authorization header of your requests.
            </p>
          </div>
        </div>

        <p className="text-sm text-gray-600 mb-4">Method: <span className="font-semibold text-gray-900">Bearer Token</span></p>
      </div>

      {/* Common Headers */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="font-semibold text-gray-900 mb-4">Common Headers</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm text-gray-600">Header Name</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Type</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Required</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Description</th>
                <th className="text-left py-3 px-4 text-sm text-gray-600">Example</th>
              </tr>
            </thead>
            <tbody>
              {headers.map((header, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <code className="text-sm text-blue-600">{header.name}</code>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{header.type}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex px-2 py-1 rounded text-xs ${
                        header.required
                          ? 'bg-red-50 text-red-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {header.required ? 'Required' : 'Optional'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">{header.description}</td>
                  <td className="py-3 px-4">
                    <code className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                      {header.example}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
