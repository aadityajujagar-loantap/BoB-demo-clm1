// types.ts
export interface Applicant {
  customer_title: string;
  customer_name: string;
  gender: string;
  age: string;
  pan: string;
  dob: string;
  ckyc_number: string;
  add1: string;
  add2: string;
  zipcode: string;
  mobile_no: string;
  aadhar_no: string;
  loan_tenure: string;
  repayment_type: string;
  sanction_limit: string;
  bank_sanction_amount: string;
  gold_purity: string;
  gold_value: string;
  realizable_security_value: string;
  ltv: string;
  email: string;
  city: string;
  state: string;
}

export interface LoanPayload {
  lead_id: string;
  product_code: string;
  applicant: Applicant;
}

export const loanPayload: LoanPayload = {
  lead_id: "LT-20251103-0009",
  product_code: "001",
  applicant: {
    customer_title: "Mr",
    customer_name: "Ravi Kumar",
    gender: "Male",
    age: "19",
    pan: "ABCDE1234F",
    dob: "1991-09-11",
    ckyc_number: "12345678912000",
    add1: "A-1, Main road, Shivajinagar",
    add2: "Pune",
    zipcode: "411006",
    mobile_no: "8668735306",
    aadhar_no: "XXXXXXXX1234",
    loan_tenure: "12",
    repayment_type: "Bullet",
    sanction_limit: "250000",
    bank_sanction_amount: "120675",
    gold_purity: "22",
    gold_value: "315000",
    realizable_security_value: "150000",
    ltv: "65",
    email: "ajinkya.yejare@loantap.in",
    city: "Pune",
    state: "MH"
  }
};