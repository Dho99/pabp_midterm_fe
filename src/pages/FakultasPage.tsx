import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { fakultasSchema, type FakultasFormValues } from "@/schemas";
import { fakultasService } from "@/services/fakultasService";
import type { Fakultas } from "@/types";
import { toast } from "sonner";
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    Loader2,
    ChevronLeft,
    ChevronRight,
    Building2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PAGE_SIZE = 10;

export default function FakultasPage() {
    const [data, setData] = useState<Fakultas[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    // Dialog state
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editItem, setEditItem] = useState<Fakultas | null>(null);
    const [deleteItem, setDeleteItem] = useState<Fakultas | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<FakultasFormValues>({
        resolver: zodResolver(fakultasSchema),
    });

    // Fetch data
    const fetchData = async () => {
        setLoading(true);
        try {
            const result = await fakultasService.getAll();
            setData(result);
        } catch {
            toast.error("Gagal memuat data fakultas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Client-side search & pagination
    const filtered = useMemo(
        () =>
            data.filter((item) =>
                item.namaFakultas.toLowerCase().includes(search.toLowerCase()),
            ),
        [data, search],
    );

    const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
    const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

    // Reset page when search changes
    useEffect(() => {
        setPage(1);
    }, [search]);

    // Open dialog for create/edit
    const openDialog = (item?: Fakultas) => {
        if (item) {
            setEditItem(item);
            reset({ namaFakultas: item.namaFakultas });
        } else {
            setEditItem(null);
            reset({ namaFakultas: "" });
        }
        setDialogOpen(true);
    };

    // Submit create/edit
    const onSubmit = async (values: FakultasFormValues) => {
        setIsSubmitting(true);
        try {
            if (editItem) {
                await fakultasService.update({
                    fakultasId: editItem.id,
                    ...values,
                });
                toast.success("Fakultas berhasil diperbarui");
            } else {
                await fakultasService.create(values);
                toast.success("Fakultas berhasil ditambahkan");
            }
            setDialogOpen(false);
            fetchData();
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            toast.error(err.response?.data?.error || "Operasi gagal");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete
    const handleDelete = async () => {
        if (!deleteItem) return;
        try {
            await fakultasService.remove(deleteItem.id);
            toast.success("Fakultas berhasil dihapus");
            setDeleteItem(null);
            fetchData();
        } catch (error: unknown) {
            const err = error as { response?: { data?: { error?: string } } };
            toast.error(err.response?.data?.error || "Gagal menghapus");
        }
    };

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="flex items-center gap-2 text-2xl font-bold">
                        <Building2 className="h-7 w-7 text-primary" />
                        Manajemen Fakultas
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Kelola data fakultas universitas
                    </p>
                </div>
                <Button onClick={() => openDialog()} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Tambah Fakultas
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    placeholder="Cari fakultas..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                />
            </div>

            {/* Table */}
            <div className="rounded-lg border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-16">No</TableHead>
                            <TableHead>Nama Fakultas</TableHead>
                            <TableHead className="w-32 text-center">
                                Aksi
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="h-32 text-center"
                                >
                                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                                </TableCell>
                            </TableRow>
                        ) : paginated.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={3}
                                    className="h-32 text-center text-muted-foreground"
                                >
                                    {search
                                        ? "Tidak ada hasil pencarian"
                                        : "Belum ada data fakultas"}
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginated.map((item, idx) => (
                                <TableRow key={item.id}>
                                    <TableCell className="font-medium text-muted-foreground">
                                        {(page - 1) * PAGE_SIZE + idx + 1}
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        {item.namaFakultas}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center justify-center gap-1">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-blue-500 hover:text-blue-600"
                                                onClick={() => openDialog(item)}
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:text-destructive"
                                                onClick={() =>
                                                    setDeleteItem(item)
                                                }
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Menampilkan {(page - 1) * PAGE_SIZE + 1}–
                        {Math.min(page * PAGE_SIZE, filtered.length)} dari{" "}
                        {filtered.length} data
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <span className="text-sm font-medium">
                            {page} / {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="icon"
                            className="h-8 w-8"
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {/* Create/Edit Dialog */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {editItem ? "Edit Fakultas" : "Tambah Fakultas"}
                        </DialogTitle>
                        <DialogDescription>
                            {editItem
                                ? "Perbarui data fakultas di bawah ini"
                                : "Isi data untuk menambahkan fakultas baru"}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="namaFakultas">
                                    Nama Fakultas
                                </Label>
                                <Input
                                    id="namaFakultas"
                                    placeholder="Masukkan nama fakultas"
                                    {...register("namaFakultas")}
                                />
                                {errors.namaFakultas && (
                                    <p className="text-xs text-destructive">
                                        {errors.namaFakultas.message}
                                    </p>
                                )}
                            </div>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : null}
                                {editItem ? "Simpan Perubahan" : "Tambah"}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog
                open={!!deleteItem}
                onOpenChange={(open) => !open && setDeleteItem(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Hapus Fakultas?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Anda yakin ingin menghapus fakultas{" "}
                            <strong>{deleteItem?.namaFakultas}</strong>?
                            Tindakan ini tidak dapat dibatalkan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Batal</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Hapus
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
