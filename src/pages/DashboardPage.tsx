import { useEffect, useState } from "react";
import { Building2, BookOpen, GraduationCap, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fakultasService } from "@/services/fakultasService";
import { prodiService } from "@/services/prodiService";
import { mahasiswaService } from "@/services/mahasiswaService";
import { useAuth } from "@/contexts/AuthContext";

interface StatsCard {
  title: string;
  value: number;
  icon: React.ElementType;
  gradient: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [fakultas, prodi, mahasiswa] = await Promise.all([
          fakultasService.getAll(),
          prodiService.getAll(),
          mahasiswaService.getAll(),
        ]);
        setStats([
          {
            title: "Total Fakultas",
            value: fakultas.length,
            icon: Building2,
            gradient: "from-blue-500 to-blue-700",
          },
          {
            title: "Total Prodi",
            value: prodi.length,
            icon: BookOpen,
            gradient: "from-emerald-500 to-emerald-700",
          },
          {
            title: "Total Mahasiswa",
            value: mahasiswa.length,
            icon: GraduationCap,
            gradient: "from-violet-500 to-violet-700",
          },
          {
            title: "Pengguna Aktif",
            value: 1,
            icon: Users,
            gradient: "from-amber-500 to-amber-700",
          },
        ]);
      } catch {
        // Fail silently — stats are optional
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/20 p-6">
        <h1 className="text-2xl font-bold">
          Selamat Datang,{" "}
          <span className="text-primary">{user?.username || "Admin"}</span>! 👋
        </h1>
        <p className="mt-1 text-muted-foreground">
          Kelola data akademik Anda dari dashboard SIMAK Lite.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="pb-2">
                  <div className="h-4 w-24 rounded bg-muted" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-16 rounded bg-muted" />
                </CardContent>
              </Card>
            ))
          : stats.map((stat) => (
              <Card
                key={stat.title}
                className="group relative overflow-hidden transition-shadow hover:shadow-lg"
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-5 transition-opacity group-hover:opacity-10`}
                />
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </CardTitle>
                  <div
                    className={`rounded-lg bg-gradient-to-br ${stat.gradient} p-2`}
                  >
                    <stat.icon className="h-4 w-4 text-white" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{stat.value}</p>
                </CardContent>
              </Card>
            ))}
      </div>
    </div>
  );
}
