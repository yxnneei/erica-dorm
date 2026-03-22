import { createClient } from "@/utils/supabase/server";
import { MonthlyTrendChart } from "@/components/points/MonthlyTrendChart";
import { cn } from "@/lib/utils";
import type { PointsLog, WarningLevel } from "@/types";

function getWarningLevel(total: number): {
  level: WarningLevel;
  label: string;
  color: string;
} {
  if (total >= 0)
    return {
      level: "safe",
      label: "정상",
      color: "bg-green-100 text-green-700",
    };
  if (total >= -9)
    return {
      level: "caution",
      label: "주의",
      color: "bg-yellow-100 text-yellow-700",
    };
  if (total >= -19)
    return {
      level: "warning",
      label: "경고",
      color: "bg-orange-100 text-orange-700",
    };
  return { level: "danger", label: "위험", color: "bg-red-100 text-red-700" };
}

function getMonthlyData(logs: PointsLog[]) {
  const map = new Map<string, number>();
  for (const log of logs) {
    const d = new Date(log.created_at);
    const key = `${d.getMonth() + 1}월`;
    map.set(key, (map.get(key) ?? 0) + log.points);
  }
  // 최근 6개월
  const result: { month: string; score: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const key = `${d.getMonth() + 1}월`;
    result.push({ month: key, score: map.get(key) ?? 0 });
  }
  return result;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}.${d.getDate()}`;
}

export default async function PointsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: logs } = await supabase
    .from("points_log")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const allLogs = (logs as PointsLog[]) ?? [];
  const total = allLogs.reduce((sum, r) => sum + r.points, 0);
  const { label, color } = getWarningLevel(total);
  const monthlyData = getMonthlyData(allLogs);

  return (
    <div className="px-4 py-4 space-y-5">
      {/* 총점 카드 */}
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm text-gray-500">현재 상벌점</p>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              color,
            )}
          >
            {label}
          </span>
        </div>
        <p
          className={cn(
            "text-4xl font-bold",
            total > 0
              ? "text-blue-600"
              : total < 0
                ? "text-red-500"
                : "text-gray-900",
          )}
        >
          {total > 0 ? `+${total}` : total}점
        </p>
      </div>

      {/* 월별 추이 그래프 */}
      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">월별 추이</h2>
        <MonthlyTrendChart data={monthlyData} />
      </div>

      {/* 내역 타임라인 */}
      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-700">
          상벌점 내역
        </h2>
        {allLogs.length > 0 ? (
          <div className="space-y-2">
            {allLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-white px-4 py-3.5 shadow-sm"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm text-gray-800">{log.reason}</p>
                  <p className="mt-0.5 text-xs text-gray-400">
                    {formatDate(log.created_at)}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 ml-3 text-sm font-bold",
                    log.points > 0 ? "text-blue-600" : "text-red-500",
                  )}
                >
                  {log.points > 0 ? `+${log.points}` : log.points}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-white px-4 py-8 text-center text-sm text-gray-400 shadow-sm">
            상벌점 내역이 없습니다.
          </p>
        )}
      </div>
    </div>
  );
}
