"use client"

import { useState } from "react"
import { Trash2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  calculateTotalWeight,
  calculateTotalVolume,
  type CargoItem,
  type TruckSpecs,
  DEFAULT_TRUCK_SPECS,
} from "@/lib/cargo-calculations"

interface DashboardPanelProps {
  items: CargoItem[]
  onRemoveItem: (id: string) => void
  onUpdateItem: (id: string, updates: Partial<CargoItem>) => void
  selectedId: string | null
  specs?: TruckSpecs
}

export default function DashboardPanel({
  items,
  onRemoveItem,
  onUpdateItem,
  selectedId,
  specs = DEFAULT_TRUCK_SPECS,
}: DashboardPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const totalWeight = calculateTotalWeight(items)
  const totalVolume = calculateTotalVolume(items)

  const positionColors = {
    front: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    middle: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    rear: "bg-pink-500/20 text-pink-300 border-pink-500/30",
  }

  const positionLabels = {
    front: "Передняя",
    middle: "Средняя",
    rear: "Задняя",
  }

  return (
    <div className="space-y-4">
      {/* Summary Stats */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Сводка груза</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-secondary/50 p-3 rounded">
              <p className="text-xs text-muted-foreground mb-1">Всего позиций</p>
              <p className="text-2xl font-bold text-primary">{items.length}</p>
            </div>
            <div className="bg-secondary/50 p-3 rounded">
              <p className="text-xs text-muted-foreground mb-1">Общий вес</p>
              <p className="text-lg font-bold text-accent">
                {(totalWeight / 1000).toFixed(1)}Т / {(specs.totalCapacityKg / 1000).toFixed(0)}Т
              </p>
            </div>
          </div>
          <div className="bg-secondary/50 p-3 rounded">
            <p className="text-xs text-muted-foreground mb-1">Общий объём</p>
            <p className="text-lg font-bold text-foreground">
              {totalVolume.toFixed(2)} / {specs.totalCapacityM3} м³
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Cargo List */}
      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Список грузов</CardTitle>
        </CardHeader>
        <CardContent>
          {items.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">Грузы не добавлены</p>
              <p className="text-xs text-muted-foreground mt-1">Используйте форму для добавления позиций</p>
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setEditingId(item.id === editingId ? null : item.id)}
                  className={`p-3 rounded border transition-colors cursor-pointer ${
                    item.id === selectedId
                      ? "bg-primary/20 border-primary/50"
                      : editingId === item.id
                        ? "bg-secondary/50 border-border"
                        : "bg-secondary/30 border-border hover:bg-secondary/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-sm truncate">{item.name}</h4>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        <span className={`text-xs px-2 py-1 rounded border ${positionColors[item.position]}`}>
                          {positionLabels[item.position]}
                        </span>
                        <span className="text-xs bg-muted/50 px-2 py-1 rounded">{item.weight} кг</span>
                        <span className="text-xs bg-muted/50 px-2 py-1 rounded">{item.volume.toFixed(2)} м³</span>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          onRemoveItem(item.id)
                        }}
                        className="p-1 hover:bg-red-500/20 rounded transition-colors"
                        title="Удалить"
                      >
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </div>

                  {/* Edit Mode */}
                  {editingId === item.id && (
                    <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <label className="text-muted-foreground mb-1 block">Положение</label>
                          <select
                            value={item.position}
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                position: e.target.value as "front" | "middle" | "rear",
                              })
                            }
                            className="w-full px-2 py-1 bg-input border border-border rounded text-foreground"
                          >
                            <option value="front">Передняя</option>
                            <option value="middle">Средняя</option>
                            <option value="rear">Задняя</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-muted-foreground mb-1 block">Вес (кг)</label>
                          <input
                            type="number"
                            step="0.1"
                            value={item.weight}
                            onChange={(e) =>
                              onUpdateItem(item.id, {
                                weight: Number.parseFloat(e.target.value) || 0,
                              })
                            }
                            className="w-full px-2 py-1 bg-input border border-border rounded text-foreground"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground mb-1 block">Объём (м³)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.volume}
                          onChange={(e) =>
                            onUpdateItem(item.id, {
                              volume: Number.parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-full px-2 py-1 bg-input border border-border rounded text-foreground text-sm"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
