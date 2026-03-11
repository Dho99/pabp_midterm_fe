import api from "@/lib/axios";
import type { Mahasiswa } from "@/types";

const ENDPOINT = "/mahasiswa";

export const mahasiswaService = {
    getAll: async (): Promise<Mahasiswa[]> => {
        const response = await api.get(`${ENDPOINT}/`);
        return response.data;
    },

    create: async (payload: {
        npm: string;
        nama: string;
        kelas: string;
        prodiId: string;
    }): Promise<Mahasiswa> => {
        const response = await api.post(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    update: async (payload: {
        npm: string;
        nama?: string;
        kelas?: string;
        prodiId?: string;
    }): Promise<Mahasiswa> => {
        const response = await api.put(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    remove: async (npm: string): Promise<void> => {
        await api.delete(`${ENDPOINT}/`, { data: { data: { npm } } });
    },
};
