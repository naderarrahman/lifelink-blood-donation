export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];
export type Role = "donor" | "volunteer" | "admin";
export type AccountStatus = "active" | "blocked";
export type RequestStatus = "pending" | "inprogress" | "done" | "canceled";

export interface Profile {
  id: string; name: string; email: string; avatar?: string; image?: string;
  bloodGroup?: string; district?: string; upazila?: string; role: Role; status: AccountStatus;
}
export interface DonationRequest {
  id: string; requesterId: string; requesterName: string; requesterEmail: string;
  recipientName: string; recipientDistrict: string; recipientUpazila: string;
  hospitalName: string; fullAddress: string; bloodGroup: string;
  donationDate: string; donationTime: string; requestMessage: string;
  status: RequestStatus; donor?: { id: string; name: string; email: string } | null;
  createdAt?: string;
}
export interface Paged<T> { items: T[]; pagination: { page: number; limit: number; total: number; pages: number } }
export interface Funding { id: string; userName: string; amount: number; currency: string; date: string }
export interface FundingList { items: Funding[]; total: number }
export interface DonorHit { id: string; name: string; avatar: string; bloodGroup: string; district: string; upazila: string }
export interface AdminStats { totalUsers: number; totalRequests: number; totalFunding: number; byStatus: Record<string, number>; dailyLast30: { date: string; count: number }[] }
