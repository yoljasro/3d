"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface CargoFormProps {
  onAddCargo: (item: {
    name: string
    weight: number
    volume: number
    position: "front" | "middle" | "rear"
  }) => void
}

export default function CargoForm({ onAddCargo }: CargoFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    weight: 0,
    volume: 0,
    position: "middle" as const,
  })

  const [weightUnit, setWeightUnit] = useState<"kg" | "ton">("kg")
  const [volumeUnit, setVolumeUnit] = useState<"m3" | "l">("m3")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || formData.weight <= 0 || formData.volume <= 0) {
      alert("Пожалуйста, заполните все поля корректными значениями")
      return
    }

    // Convert to kg and m3
    const weightInKg = weightUnit === "ton" ? formData.weight * 1000 : formData.weight
    const volumeInM3 = volumeUnit === "l" ? formData.volume / 1000 : formData.volume

    onAddCargo({
      name: formData.name,
      weight: weightInKg,
      volume: volumeInM3,
      position: formData.position,
    })

    // Reset form
    setFormData({
      name: "",
      weight: 0,
      volume: 0,
      position: "middle",
    })
  }

  return (
    <Card className="bg-card border-border sticky top-4">
      <CardHeader>
        <CardTitle className="text-lg">Добавить груз</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Наименование груза</label>
            <input
              type="text"
              placeholder="Например, электроника"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Weight */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Вес</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0"
                value={formData.weight || ""}
                onChange={(e) => setFormData({ ...formData, weight: Number.parseFloat(e.target.value) || 0 })}
                className="flex-1 px-3 py-2 bg-input border border-border rounded text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value as "kg" | "ton")}
                className="px-3 py-2 bg-input border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="kg">кг</option>
                <option value="ton">тонн</option>
              </select>
            </div>
          </div>

          {/* Volume */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Объём</label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="0"
                value={formData.volume || ""}
                onChange={(e) => setFormData({ ...formData, volume: Number.parseFloat(e.target.value) || 0 })}
                className="flex-1 px-3 py-2 bg-input border border-border rounded text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <select
                value={volumeUnit}
                onChange={(e) => setVolumeUnit(e.target.value as "m3" | "l")}
                className="px-3 py-2 bg-input border border-border rounded text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="m3">м³</option>
                <option value="l">Л</option>
              </select>
            </div>
          </div>

          {/* Position */}
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">Положение</label>
            <div className="grid grid-cols-3 gap-2">
              {(["front", "middle", "rear"] as const).map((pos) => {
                const positionLabels = {
                  front: "Передняя",
                  middle: "Средняя",
                  rear: "Задняя",
                }
                return (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => setFormData({ ...formData, position: pos })}
                    className={`py-2 px-3 rounded font-medium transition-colors text-sm ${
                      formData.position === pos
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    }`}
                  >
                    {positionLabels[pos]}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2"
          >
            Добавить груз
          </Button>
        </form>

        {/* Unit Reference */}
        <div className="mt-6 pt-4 border-t border-border text-xs text-muted-foreground space-y-1">
          <p>Конвертация единиц:</p>
          <p>• 1 тонна = 1 000 кг</p>
          <p>• 1 м³ = 1 000 Л</p>
        </div>
      </CardContent>
    </Card>
  )
}
