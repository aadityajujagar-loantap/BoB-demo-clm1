import { assetPath } from "@/lib/utils";

export type DummyNbfc = {
  partner_id: number;
  id?: number;
  nbfc_name: string;
  name?: string;
  registration_number: string;
  contact_email: string;
  business_limit: string;
  business?: string;
  is_active: boolean;
  logo: string;
};

export const DUMMY_NBFC_PARTNERS: DummyNbfc[] = [
  {
    partner_id: 1001,
    nbfc_name: "Muthoot Finance",
    registration_number: "L65910KL1997PLC011300",
    contact_email: "colending@muthootgroup.com",
    business_limit: "\u20B964,00,00,000",
    is_active: true,
    logo: assetPath("/images/muthoot-logo.png"),
  },
  {
    partner_id: 1002,
    nbfc_name: "Capri Global Capital",
    registration_number: "L65921MH1994PLC173469",
    contact_email: "alliances@capriglobal.in",
    business_limit: "\u20B962,50,00,000",
    is_active: true,
    logo: assetPath("/images/capri.png"),
  },
  {
    partner_id: 1003,
    nbfc_name: "Bajaj Finance",
    registration_number: "L65910MH1987PLC042961",
    contact_email: "partnerships@bajajfinance.in",
    business_limit: "\u20B985,00,00,000",
    is_active: true,
    logo: assetPath("/images/bajaj.jpg"),
  },
  {
    partner_id: 1004,
    nbfc_name: "U GRO Capital",
    registration_number: "L67120MH1993PLC070739",
    contact_email: "partners@ugrocapital.com",
    business_limit: "\u20B948,00,00,000",
    is_active: true,
    logo: assetPath("/images/ugro.jpg"),
  },
  {
    partner_id: 1005,
    nbfc_name: "Clix Capital",
    registration_number: "U65999DL1994PLC057984",
    contact_email: "colending@clix.capital",
    business_limit: "\u20B944,00,00,000",
    is_active: true,
    logo: assetPath("/images/clix.jpg"),
  },
  {
    partner_id: 1006,
    nbfc_name: "IIFL Finance",
    registration_number: "L67100MH1995PLC093797",
    contact_email: "alliances@iifl.com",
    business_limit: "\u20B972,00,00,000",
    is_active: true,
    logo: assetPath("/images/IIFLFinanceLogo.png"),
  },
  {
    partner_id: 1007,
    nbfc_name: "Tata Capital",
    registration_number: "U65990MH1991PLC060670",
    contact_email: "alliances@tatacapital.com",
    business_limit: "\u20B958,00,00,000",
    is_active: true,
    logo: assetPath("/images/bom-logo-small.png"),
  },
  {
    partner_id: 1008,
    nbfc_name: "Shriram Finance",
    registration_number: "L65191TN1979PLC007874",
    contact_email: "bankingpartners@shriramfinance.in",
    business_limit: "\u20B951,00,00,000",
    is_active: true,
    logo: assetPath("/images/bom-logo-small.png"),
  },
  {
    partner_id: 1009,
    nbfc_name: "Mahindra Finance",
    registration_number: "L65921MH1991PLC059642",
    contact_email: "alliances@mahindrafinance.com",
    business_limit: "\u20B946,00,00,000",
    is_active: true,
    logo: assetPath("/images/bom-logo-small.png"),
  },
  {
    partner_id: 1010,
    nbfc_name: "Piramal Finance",
    registration_number: "L65910MH1984PLC032639",
    contact_email: "partnerships@piramal.com",
    business_limit: "\u20B939,00,00,000",
    is_active: false,
    logo: assetPath("/images/bom-logo-small.png"),
  },
];

export const NBFC_LOGO_FALLBACK = assetPath("/images/bom-logo-small.png");

export function getNbfcLogo(name?: string | null, logo?: string | null) {
  if (logo) return logo;

  const normalized = (name ?? "").toLowerCase().replace(/\s+/g, " ").trim();

  if (normalized.includes("muthoot")) return assetPath("/images/muthoot-logo.png");
  if (normalized.includes("capri")) return assetPath("/images/capri.png");
  if (normalized.includes("bajaj")) return assetPath("/images/bajaj.jpg");
  if (normalized.includes("ugro") || normalized.includes("u gro")) return assetPath("/images/ugro.jpg");
  if (normalized.includes("clix")) return assetPath("/images/clix.jpg");
  if (normalized.includes("iifl")) return assetPath("/images/IIFLFinanceLogo.png");

  return NBFC_LOGO_FALLBACK;
}
