import api from "@/lib/axios";
import type { Fakultas } from "@/types";

const ENDPOINT = "/fakultas";

export const fakultasService = {
    getAll: async (): Promise<Fakultas[]> => {
        const response = await api.get(`${ENDPOINT}/`);
        return response.data;
    },

    create: async (payload: { namaFakultas: string }): Promise<Fakultas> => {
        const response = await api.post(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    update: async (payload: {
        fakultasId: string;
        namaFakultas: string;
    }): Promise<Fakultas> => {
        const response = await api.put(`${ENDPOINT}/`, { data: payload });
        return response.data;
    },

    remove: async (id: string): Promise<void> => {
        await api.delete(`${ENDPOINT}/`, { data: { data: { id } } });
    },
};
