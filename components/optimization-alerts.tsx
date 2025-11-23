"use client"

import { AlertCircle, AlertTriangle, CheckCircle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import {
  getOptimizationTips,
  getLoadStatus,
  type CargoItem,
  type TruckSpecs,
  DEFAULT_TRUCK_SPECS,
} from "@/lib/cargo-calculations"

interface OptimizationAlertsProps {
  items: CargoItem[]
  specs?: TruckSpecs
}

export default function OptimizationAlerts({ items, specs = DEFAULT_TRUCK_SPECS }: OptimizationAlertsProps) {
  const status = getLoadStatus(items, specs)
  const tips = getOptimizationTips(status)

  // Determine overall status
  const hasError =
    status.frontAxle.status === "danger" ||
    status.rearAxle.status === "danger" ||
    status.total.status === "danger" ||
    status.volume.status === "danger"

  const hasWarning =
    !hasError &&
    (status.frontAxle.status === "warning" ||
      status.rearAxle.status === "warning" ||
      status.total.status === "warning" ||
      status.volume.status === "warning")

  return (
    <Card
      className={`border-2 transition-colors ${
        hasError
          ? "bg-red-500/10 border-red-500/30"
          : hasWarning
            ? "bg-yellow-500/10 border-yellow-500/30"
            : "bg-emerald-500/10 border-emerald-500/30"
      }`}
    >
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Header with Status Icon */}
          <div className="flex items-start gap-3">
            {hasError ? (
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            ) : hasWarning ? (
              <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
            )}
            <div>
              <h3 className="font-semibold text-sm">
                {hasError ? "Обнаружены критические проблемы" : hasWarning ? "Предупреждения" : "Статус оптимизации"}
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                {items.length === 0
                  ? "Добавьте груз для начала анализа оптимизации"
                  : hasError
                    ? "Исправьте перегрузку перед доставкой"
                    : hasWarning
                      ? "Рекомендуемые корректировки для оптимальной загрузки"
                      : "Все системы готовы к безопасной доставке"}
              </p>
            </div>
          </div>

          {/* Tips List */}
          {items.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-border/50">
              {tips.map((tip, index) => (
                <div
                  key={index}
                  className={`text-xs p-2 rounded ${
                    tip.includes("✗")
                      ? "bg-red-500/20 text-red-300"
                      : tip.includes("⚠️")
                        ? "bg-yellow-500/20 text-yellow-300"
                        : tip.includes("🔔")
                          ? "bg-yellow-500/10 text-yellow-300"
                          : "bg-emerald-500/20 text-emerald-300"
                  }`}
                >
                  {tip}
                </div>
              ))}
            </div>
          )}

          {/* Quick Stats */}
          {items.length > 0 && (
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50">
              <div className="text-xs">
                <p className="text-muted-foreground">Эффективность по весу</p>
                <p className="font-semibold text-primary">{status.total.percentage}%</p>
              </div>
              <div className="text-xs">
                <p className="text-muted-foreground">Эффективность по объёму</p>
                <p className="font-semibold text-accent">{status.volume.percentage}%</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
