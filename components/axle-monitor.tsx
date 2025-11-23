"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  getLoadStatus,
  calculateAxleLoads,
  type CargoItem,
  type TruckSpecs,
  DEFAULT_TRUCK_SPECS,
} from "@/lib/cargo-calculations"

interface AxleMonitorProps {
  items: CargoItem[]
  specs?: TruckSpecs
}

export default function AxleMonitor({ items, specs = DEFAULT_TRUCK_SPECS }: AxleMonitorProps) {
  const status = getLoadStatus(items, specs)
  const axleLoads = calculateAxleLoads(items, specs)

  const getStatusColor = (status: "ok" | "warning" | "danger"): string => {
    switch (status) {
      case "ok":
        return "from-emerald-500 to-emerald-600"
      case "warning":
        return "from-yellow-500 to-yellow-600"
      case "danger":
        return "from-red-500 to-red-600"
    }
  }

  const getStatusBgColor = (status: "ok" | "warning" | "danger"): string => {
    switch (status) {
      case "ok":
        return "bg-emerald-500/20 border-emerald-500/50"
      case "warning":
        return "bg-yellow-500/20 border-yellow-500/50"
      case "danger":
        return "bg-red-500/20 border-red-500/50"
    }
  }

  const ProgressBar = ({
    current,
    max,
    status,
  }: {
    current: number
    max: number
    status: "ok" | "warning" | "danger"
  }) => {
    const percentage = (current / max) * 100
    return (
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">
            {current.toLocaleString("ru-RU")} / {max.toLocaleString("ru-RU")} кг
          </span>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded ${
              status === "ok"
                ? "bg-emerald-500/20 text-emerald-400"
                : status === "warning"
                  ? "bg-yellow-500/20 text-yellow-400"
                  : "bg-red-500/20 text-red-400"
            }`}
          >
            {Math.min(percentage, 100).toFixed(0)}%
          </span>
        </div>
        <div className="w-full h-3 bg-secondary rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${getStatusColor(status)} transition-all duration-300`}
            style={{ width: `${Math.min(percentage, 100)}%` }}
          />
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Front Axle */}
      <Card
        className={`bg-card border-2 transition-colors ${
          status.frontAxle.status === "danger"
            ? "border-red-500/50"
            : status.frontAxle.status === "warning"
              ? "border-yellow-500/50"
              : "border-border"
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Передняя ось</CardTitle>
            {status.frontAxle.status !== "ok" && (
              <div
                className={`w-3 h-3 rounded-full animate-pulse ${
                  status.frontAxle.status === "danger" ? "bg-red-500" : "bg-yellow-500"
                }`}
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <ProgressBar current={status.frontAxle.load} max={status.frontAxle.max} status={status.frontAxle.status} />
          <div className={`p-3 rounded border ${getStatusBgColor(status.frontAxle.status)}`}>
            <p className="text-xs font-medium">
              {status.frontAxle.status === "ok"
                ? "✓ В пределах безопасности"
                : status.frontAxle.status === "warning"
                  ? "⚠ Приближается к пределу"
                  : "✗ ПЕРЕГРУЗ!"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Rear Axle */}
      <Card
        className={`bg-card border-2 transition-colors ${
          status.rearAxle.status === "danger"
            ? "border-red-500/50"
            : status.rearAxle.status === "warning"
              ? "border-yellow-500/50"
              : "border-border"
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Задняя ось</CardTitle>
            {status.rearAxle.status !== "ok" && (
              <div
                className={`w-3 h-3 rounded-full animate-pulse ${
                  status.rearAxle.status === "danger" ? "bg-red-500" : "bg-yellow-500"
                }`}
              />
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <ProgressBar current={status.rearAxle.load} max={status.rearAxle.max} status={status.rearAxle.status} />
          <div className={`p-3 rounded border ${getStatusBgColor(status.rearAxle.status)}`}>
            <p className="text-xs font-medium">
              {status.rearAxle.status === "ok"
                ? "✓ В пределах безопасности"
                : status.rearAxle.status === "warning"
                  ? "⚠ Приближается к пределу"
                  : "✗ ПЕРЕГРУЗ!"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Total Weight & Volume */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Сводка грузоподъёмности</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground font-medium">ОБЩИЙ ВЕС</div>
            <ProgressBar current={status.total.weight} max={status.total.capacity} status={status.total.status} />
          </div>
          <div className="space-y-2">
            <div className="text-xs text-muted-foreground font-medium">ОБЩИЙ ОБЪЁМ</div>
            <ProgressBar
              current={Math.round(status.volume.volume * 100) / 100}
              max={status.volume.capacity}
              status={status.volume.status}
            />
          </div>
        </CardContent>
      </Card>
    </>
  )
}
