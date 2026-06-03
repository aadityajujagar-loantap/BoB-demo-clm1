import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useGetNbfcDetailsQuery } from "@/redux/features/nbfc/nbfcApi";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import { DUMMY_NBFC_PARTNERS, NBFC_LOGO_FALLBACK, getNbfcLogo } from "@/lib/dummyNbfcData";

const NBFCInfoCard: React.FC = () => {
   const { id } = useParams();
   const navigate = useNavigate();
  const {data: nbfcData} = useGetNbfcDetailsQuery(id);

  const fallbackNbfc = DUMMY_NBFC_PARTNERS.find((nbfc) => String(nbfc.partner_id) === String(id));
  const nbfcDetails = nbfcData?.data ?? fallbackNbfc;
  const nbfcName = nbfcDetails?.nbfc_name || "";
  const logoSrc = getNbfcLogo(nbfcName, nbfcDetails?.logo || nbfcDetails?.logoUrl);
  const incorporationDate = nbfcDetails?.date_of_incorporation
    ? new Date(nbfcDetails.date_of_incorporation).toLocaleDateString("en-GB")
    : "-";

  return (
    <Card className="p-4 shadow-md rounded-none">
      {/* Top Row */}
      <div className="flex justify-between items-center pl-5">
        <div className="flex items-center gap-3">
          {/* Back Button */}
          <button 
            onClick={() => navigate(-1)} 
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>

          {/* Logo */}
          <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center overflow-hidden border">
            {logoSrc ? (
              <img
                src={logoSrc}
                alt="NBFC Logo"
                className="w-full h-full object-contain"
                onError={(event) => {
                  event.currentTarget.src = NBFC_LOGO_FALLBACK;
                }}
              />
            ) : (
              <div className="text-[10px] text-gray-400 font-bold uppercase">
                {nbfcName.slice(0, 2)}
              </div>
            )}
          </div>

          <div>
            <h1 className="text-sm font-bold flex items-center gap-12">
              {nbfcName}
              <Badge className="bg-green-200 text-green-700 border border-green-200 shadow-none flex items-center gap-1.5 px-2 py-0 hover:bg-green-50 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                Verified
              </Badge>
            </h1>
            <p className="text-xs text-gray-600">Registration Number: {nbfcDetails?.registration_number ?? "-"}</p>
          </div>
        </div>

        <div className="text-xs text-gray-700 text-right pr-8">
          <p className="text-gray-500 text-xs">Date of Incorporation</p>
          <p className="font-semibold">{incorporationDate}</p>
        </div>
      </div>

      <div className="border-b-1 pt-3 w-full"></div>

      {/* Second Row with 6 columns */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 px-8 mt-4 text-sm">
        <div>
          <p className="text-gray-500 text-xs">Business Limit</p>
          <p className="font-medium text-xs">{nbfcDetails?.business_limit ?? "-"}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Date of Impairment</p>
          <p className="font-medium text-xs">{nbfcDetails?.impairmentDate ?? "-"}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Contact Person</p>
          <p className="font-medium text-xs">{nbfcDetails?.contact_person ?? "Partnership Desk"}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Contact Email</p>
          <p className="font-medium text-xs">{nbfcDetails?.contact_email ?? "-"}</p>
        </div>
        <div>
          <p className="text-gray-500 text-xs">Phone Number</p>
          <p className="font-medium text-xs">{nbfcDetails?.phone_number ?? "-"}</p>
        </div>

        {/* View More column */}
        <div className="flex items-center justify-end">
          <Button size="sm" variant="outline" onClick={() => {navigate(`/onboarding/nbfc-form/${id}`)}}>
            View More ▾
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default NBFCInfoCard;
