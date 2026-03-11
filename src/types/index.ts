// ============================================================
// SIMAK Lite — TypeScript Interfaces
// ============================================================

export interface User {
    id: string;
    email: string;
    name: string;
    username: string;
    password?: string;
}

export interface Fakultas {
    id: string;
    namaFakultas: string;
}

export interface Prodi {
    id: string;
    namaProdi: string;
    fakultasId: string;
    fakultas?: Fakultas;
}

export interface Mahasiswa {
    id: string;
    npm: string;
    nama: string;
    kelas: string;
    prodiId: string;
    prodi?: Prodi;
}

export interface AuthUser {
    id: string;
    email: string;
    username: string;
}

export interface ApiResponse<T> {
    data?: T;
    message?: string;
    error?: string;
}
