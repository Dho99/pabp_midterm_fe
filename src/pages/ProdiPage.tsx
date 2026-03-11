import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { prodiSchema, type ProdiFormValues } from "@/schemas";
import { prodiService } from "@/services/prodiService";
import { fakultasService } from "@/services/fakultasService";
import type { Prodi, Fakultas } from "@/types";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { Badge } from "@/components/ui/badge";

const PAGE_SIZE = 10;

export default function ProdiPage() {
  const [data, setData] = useState<Prodi[]>([]);
  const [fakultasList, setFakultasList] = useState<Fakultas[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Prodi | null>(null);
  const [deleteItem, setDeleteItem] = useState<Prodi | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ProdiFormValues>({
    resolver: zodResolver(prodiSchema),
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodiResult, fakultasResult] = await Promise.all([
        prodiService.getAll(),
        fakultasService.getAll(),
      ]);
      setData(prodiResult);
      setFakultasList(fakultasResult);
    } catch {
      toast.error("Gagal memuat data prodi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(
    () =>
      data.filter((item) =>
        item.namaProdi.toLowerCase().includes(search.toLowerCase()),
      ),
    [data, search],
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search]);

  // Helpers
  const getFakultasName = (fakultasId: string) => {
    return (
      fakultasList.find((f) => f.id === fakultasId)?.namaFakultas || fakultasId
    );
  };

  const openDialog = (item?: Prodi) => {
    if (item) {
      setEditItem(item);
      reset({ namaProdi: item.namaProdi, fakultasId: item.fakultasId });
    } else {
      setEditItem(null);
      reset({ namaProdi: "", fakultasId: "" });
    }
    setDialogOpen(true);
  };

  const onSubmit = async (values: ProdiFormValues) => {
    setIsSubmitting(true);
    try {
      if (editItem) {
        await prodiService.update({ id: editItem.id, ...values });
        toast.success("Prodi berhasil diperbarui");
      } else {
        await prodiService.create(values);
        toast.success("Prodi berhasil ditambahkan");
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

  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await prodiService.remove(deleteItem.id);
      toast.success("Prodi berhasil dihapus");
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
            <BookOpen className="h-7 w-7 text-primary" />
            Manajemen Program Studi
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola data program studi universitas
          </p>
        </div>
        <Button onClick={() => openDialog()} className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah Prodi
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Cari program studi..."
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
              <TableHead>Nama Prodi</TableHead>
              <TableHead>Fakultas</TableHead>
              <TableHead className="w-32 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} className="h-32 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="h-32 text-center text-muted-foreground"
                >
                  {search
                    ? "Tidak ada hasil pencarian"
                    : "Belum ada data prodi"}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((item, idx) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-muted-foreground">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </TableCell>
                  <TableCell className="font-medium">
                    {item.namaProdi}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {getFakultasName(item.fakultasId)}
                    </Badge>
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
                        onClick={() => setDeleteItem(item)}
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
            {Math.min(page * PAGE_SIZE, filtered.length)} dari {filtered.length}{" "}
            data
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
              {editItem ? "Edit Program Studi" : "Tambah Program Studi"}
            </DialogTitle>
            <DialogDescription>
              {editItem
                ? "Perbarui data prodi di bawah ini"
                : "Isi data untuk menambahkan prodi baru"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="namaProdi">Nama Prodi</Label>
                <Input
                  id="namaProdi"
                  placeholder="Masukkan nama program studi"
                  {...register("namaProdi")}
                />
                {errors.namaProdi && (
                  <p className="text-xs text-destructive">
                    {errors.namaProdi.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Fakultas</Label>
                <Select
                  value={editItem?.fakultasId || undefined}
                  onValueChange={(val) => val && setValue("fakultasId", val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih fakultas" />
                  </SelectTrigger>
                  <SelectContent>
                    {fakultasList.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.namaFakultas}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" {...register("fakultasId")} />
                {errors.fakultasId && (
                  <p className="text-xs text-destructive">
                    {errors.fakultasId.message}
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
            <AlertDialogTitle>Hapus Program Studi?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus prodi{" "}
              <strong>{deleteItem?.namaProdi}</strong>? Tindakan ini tidak dapat
              dibatalkan.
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
