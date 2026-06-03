import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// format a number into Indian number format
export function formatIndianNumber(value: string): string {
  const cleaned = value.replace(/[^0-9]/g, "");
  const num = parseInt(cleaned, 10);
  if (isNaN(num)) return "";

  return num.toLocaleString("en-IN"); // Indian number format
}

export function clampPercentage(value: number): number | "" {
  return Math.min(100, Math.max(0, value));
}

export const getFormattedDateTime = () => {
  const now = new Date();
  const parts = now
    .toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
    .replace(",", "")
    .split(" ");

  // Insert comma after month
  return `${parts[0]} ${parts[1]}, ${parts[2]} ${parts[3]}`;
};

export function assetPath(path: string): string {
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/*$/, "/");
  return `${base}${path.replace(/^\//, "")}`;
}

export function formatIndianCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function mask(doc: string | null | undefined): string | null | undefined {
  if (!doc) return doc;
  return doc.slice(0, -4).replace(/./g, 'X') + doc.slice(-4);
}
export function getCookie(name: string) {
  const nameEQ = name + "=";
  const cookie = document.cookie.split('; ').find((c) => c.startsWith(nameEQ));
  if (!cookie) return undefined;

  const value = cookie.split('=')[1];
  // For XSRF-TOKEN, decode the URL-encoded value
  return value ? decodeURIComponent(value) : undefined;
}
// Utility function to export data as CSV
export function exportToCSV(data: any[], filename: string) {
  if (data.length === 0) return;

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header];
        // Handle values that might contain commas
        if (typeof value === 'string' && value.includes(',')) {
          return `"${value}"`;
        }
        return value;
      }).join(',')
    )
  ].join('\n');

  // Create and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Format currency for Indian Rupees
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

// Format large numbers with K, L, Cr suffixes
export function formatLargeNumber(num: number): string {
  num = Number(num) || 0;
  if (num >= 10000000) {
    return `₹${(num / 10000000)?.toFixed(2)} Cr`;
  } else if (num >= 100000) {
    return `₹${(num / 100000)?.toFixed(2)} L`;
  } else if (num >= 1000) {
    return `₹${(num / 1000)?.toFixed(2)} K`;
  }
  return `₹${num?.toFixed(2)}`;
}

// Generate mock data for months
export function generateMonthlyData(months: number = 12) {
  const data = [];
  const now = new Date();
  
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    data.push({
      month: monthName,
      date: date,
    });
  }
  
  return data;
}
