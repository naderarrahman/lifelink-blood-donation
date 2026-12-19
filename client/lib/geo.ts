import data from "./bd-data.json";
const typed = data as { districts: string[]; upazilas: Record<string, string[]> };
export const DISTRICTS: string[] = typed.districts;
export const UPazilasByDistrict: Record<string, string[]> = typed.upazilas;
export const upazilasFor = (district: string) => UPazilasByDistrict[district] ?? [];
