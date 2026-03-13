import { z } from "zod";

// ============================================================
// Auth Schemas
// ============================================================

export const loginSchema = z.object({
    email: z.string().email("Email tidak valid"),
    password: z.string().min(6, "Password minimal 6 karakter"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const userSchema = z.object({
    email: z.string().email("Email tidak valid"),
    name: z.string().min(1, "Nama wajib diisi"),
    username: z.string().min(1, "Username wajib diisi"),
    password: z.string().min(6, "Password minimal 6 karakter"),
});

export type RegisterFormValues = z.infer<typeof userSchema>;

// ============================================================
// Fakultas Schemas
// ============================================================

export const fakultasSchema = z.object({
    namaFakultas: z.string().min(1, "Nama fakultas wajib diisi"),
});

export type FakultasFormValues = z.infer<typeof fakultasSchema>;

// ============================================================
// Prodi Schemas
// ============================================================

export const prodiSchema = z.object({
    namaProdi: z.string().min(1, "Nama prodi wajib diisi"),
    fakultasId: z.string().min(1, "Fakultas wajib dipilih"),
});

export type ProdiFormValues = z.infer<typeof prodiSchema>;

// ============================================================
// Mahasiswa Schemas
// ============================================================

export const mahasiswaSchema = z.object({
    npm: z.string().min(1, "NPM wajib diisi"),
    nama: z.string().min(1, "Nama wajib diisi"),
    kelas: z.string().min(1, "Kelas wajib diisi"),
    prodiId: z.string().min(1, "Prodi wajib dipilih"),
});

export const mahasiswaUpdateSchema = z.object({
    npm: z.string().min(1, "NPM wajib diisi"),
    nama: z.string().min(1, "Nama wajib diisi").optional(),
    kelas: z.string().min(1, "Kelas wajib diisi").optional(),
    prodiId: z.string().min(1, "Prodi wajib dipilih").optional(),
});

export type MahasiswaFormValues = z.infer<typeof mahasiswaSchema>;
