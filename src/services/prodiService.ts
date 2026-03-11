import api from "@/lib/axios";
import type { Prodi } from "@/types";

const ENDPOINT = "/prodi";

export const prodiService = {
    getAll: async (): Promise<Prodi[]> => {
        const response = await api.get(`${ENDPOINT}/`);
        return response.data;
    },

    create: async (payload: { namaProdi: string; fakultasId: string }): Promise<Prodi> => {
        const response = await api.post(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    update: async (payload: {
        id: string;
        namaProdi?: string;
        fakultasId?: string;
    }): Promise<Prodi> => {
        const response = await api.put(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`${ENDPOINT}/`, { data: { data: { id } } });
    },
};
