import { useEffect, useState, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { mahasiswaSchema, type MahasiswaFormValues } from "@/schemas";
import { mahasiswaService } from "@/services/mahasiswaService";
import { prodiService } from "@/services/prodiService";
import type { Mahasiswa, Prodi } from "@/types";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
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

export default function MahasiswaPage() {
  const [data, setData] = useState<Mahasiswa[]>([]);
  const [prodiList, setProdiList] = useState<Prodi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editItem, setEditItem] = useState<Mahasiswa | null>(null);
  const [deleteItem, setDeleteItem] = useState<Mahasiswa | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<MahasiswaFormValues>({
    resolver: zodResolver(mahasiswaSchema),
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [mhsResult, prodiResult] = await Promise.all([
        mahasiswaService.getAll(),
        prodiService.getAll(),
      ]);
      setData(mhsResult);
      setProdiList(prodiResult);
    } catch {
      toast.error("Gagal memuat data mahasiswa");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Client-side search — searches across npm, nama, and kelas
  const filtered = useMemo(
    () =>
      data.filter((item) => {
        const q = search.toLowerCase();
        return (
          item.npm.toLowerCase().includes(q) ||
          item.nama.toLowerCase().includes(q) ||
          item.kelas.toLowerCase().includes(q)
        );
      }),
    [data, search],
  );

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search]);

  // Helpers
  const getProdiName = (prodiId: string) => {
    return prodiList.find((p) => p.id === prodiId)?.namaProdi || prodiId;
  };

  const openDialog = (item?: Mahasiswa) => {
    if (item) {
      setEditItem(item);
      reset({
        npm: item.npm,
        nama: item.nama,
        kelas: item.kelas,
        prodiId: item.prodiId,
      });
    } else {
      setEditItem(null);
      reset({ npm: "", nama: "", kelas: "", prodiId: "" });
    }
    setDialogOpen(true);
  };

  // Submit — note: npm is the identifier for update/delete
  const onSubmit = async (values: MahasiswaFormValues) => {
    setIsSubmitting(true);
    try {
      if (editItem) {
        // Update uses npm as identifier, already included in values
        await mahasiswaService.update(values);
        toast.success("Mahasiswa berhasil diperbarui");
      } else {
        await mahasiswaService.create(values);
        toast.success("Mahasiswa berhasil ditambahkan");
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

  // Delete uses npm, not id
  const handleDelete = async () => {
    if (!deleteItem) return;
    try {
      await mahasiswaService.remove(deleteItem.npm);
      toast.success("Mahasiswa berhasil dihapus");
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
            <GraduationCap className="h-7 w-7 text-primary" />
            Manajemen Mahasiswa
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola data mahasiswa universitas
          </p>
        </div>
        <Button onClick={() => openDialog()} className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah Mahasiswa
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Cari NPM, nama, atau kelas..."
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
              <TableHead>NPM</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Kelas</TableHead>
              <TableHead>Program Studi</TableHead>
              <TableHead className="w-32 text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-32 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : paginated.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="h-32 text-center text-muted-foreground"
                >
                  {search
                    ? "Tidak ada hasil pencarian"
                    : "Belum ada data mahasiswa"}
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((item, idx) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium text-muted-foreground">
                    {(page - 1) * PAGE_SIZE + idx + 1}
                  </TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold">
                      {item.npm}
                    </code>
                  </TableCell>
                  <TableCell className="font-medium">{item.nama}</TableCell>
                  <TableCell>{item.kelas}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {getProdiName(item.prodiId)}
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editItem ? "Edit Mahasiswa" : "Tambah Mahasiswa"}
            </DialogTitle>
            <DialogDescription>
              {editItem
                ? "Perbarui data mahasiswa di bawah ini"
                : "Isi data untuk menambahkan mahasiswa baru"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="npm">NPM</Label>
                  <Input
                    id="npm"
                    placeholder="Masukkan NPM"
                    disabled={!!editItem}
                    {...register("npm")}
                  />
                  {errors.npm && (
                    <p className="text-xs text-destructive">
                      {errors.npm.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="kelas">Kelas</Label>
                  <Input
                    id="kelas"
                    placeholder="Masukkan kelas"
                    {...register("kelas")}
                  />
                  {errors.kelas && (
                    <p className="text-xs text-destructive">
                      {errors.kelas.message}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="nama">Nama Lengkap</Label>
                <Input
                  id="nama"
                  placeholder="Masukkan nama lengkap"
                  {...register("nama")}
                />
                {errors.nama && (
                  <p className="text-xs text-destructive">
                    {errors.nama.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Program Studi</Label>
                <Select
                  value={editItem?.prodiId || undefined}
                  onValueChange={(val) => val && setValue("prodiId", val)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih program studi" />
                  </SelectTrigger>
                  <SelectContent>
                    {prodiList.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.namaProdi}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <input type="hidden" {...register("prodiId")} />
                {errors.prodiId && (
                  <p className="text-xs text-destructive">
                    {errors.prodiId.message}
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

      {/* Delete Confirmation — uses npm, not id */}
      <AlertDialog
        open={!!deleteItem}
        onOpenChange={(open) => !open && setDeleteItem(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Mahasiswa?</AlertDialogTitle>
            <AlertDialogDescription>
              Anda yakin ingin menghapus mahasiswa{" "}
              <strong>{deleteItem?.nama}</strong> (NPM: {deleteItem?.npm})?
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
