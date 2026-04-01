import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface PartDTO {
    specifications: string;
    partNumber: string;
    partName: string;
    description: string;
    category: string;
    image?: ExternalBlob;
}
export interface Part {
    id: bigint;
    specifications: string;
    partNumber: string;
    createdAt: bigint;
    partName: string;
    description: string;
    category: string;
    image?: ExternalBlob;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addPart(partDTO: PartDTO): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    checkAdmin(user: Principal): Promise<boolean>;
    deletePart(id: bigint): Promise<void>;
    editPart(id: bigint, partDTO: PartDTO): Promise<void>;
    getAllParts(): Promise<Array<Part>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getPart(id: bigint): Promise<Part | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchPartsByNumber(searchTerm: string): Promise<Array<Part>>;
    verifyAdmin(id: string, password: string): Promise<boolean>;
}
