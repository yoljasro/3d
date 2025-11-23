"use client"

import { useState } from "react"
import { Settings } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { TruckSpecs } from "@/lib/cargo-calculations"

interface TruckSettingsProps {
  specs: TruckSpecs
  onSpecsChange: (specs: TruckSpecs) => void
}

export default function TruckSettings({ specs, onSpecsChange }: TruckSettingsProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [tempSpecs, setTempSpecs] = useState(specs)

  const handleSave = () => {
    onSpecsChange(tempSpecs)
    setIsOpen(false)
  }

  const handleReset = () => {
    setTempSpecs(specs)
  }

  if (!isOpen) {
    return (
      <Button onClick={() => setIsOpen(true)} variant="outline" className="gap-2">
        <Settings className="w-4 h-4" />
        Параметры грузовика
      </Button>
    )
  }

  return (
    <Card className="bg-card border-border fixed top-20 right-4 z-50 w-96 shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Параметры грузовика</CardTitle>
          <button onClick={() => setIsOpen(false)} className="text-muted-foreground hover:text-foreground">
            ✕
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 max-h-96 overflow-y-auto">
        {/* Dimensions Section */}
        <div className="border-b border-border pb-4 mb-4">
          <h3 className="font-semibold text-sm mb-3 text-primary">Габариты фургона</h3>

          {/* Length */}
          <div className="space-y-2 mb-3">
            <label className="text-sm font-medium">Длина (метры)</label>
            <input
              type="number"
              step="0.1"
              value={tempSpecs.lengthM}
              onChange={(e) => setTempSpecs({ ...tempSpecs, lengthM: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
            <p className="text-xs text-muted-foreground">Например: 13, 13.5, 14</p>
          </div>

          {/* Width */}
          <div className="space-y-2 mb-3">
            <label className="text-sm font-medium">Ширина (сантиметры)</label>
            <input
              type="number"
              value={tempSpecs.widthCm}
              onChange={(e) => setTempSpecs({ ...tempSpecs, widthCm: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
            <p className="text-xs text-muted-foreground">Например: 245, 248, 260</p>
          </div>

          {/* Height */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Высота (сантиметры)</label>
            <input
              type="number"
              value={tempSpecs.heightCm}
              onChange={(e) => setTempSpecs({ ...tempSpecs, heightCm: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
            <p className="text-xs text-muted-foreground">Например: 270, 265, 280</p>
          </div>
        </div>

        {/* Capacity Section */}
        <div className="border-b border-border pb-4 mb-4">
          <h3 className="font-semibold text-sm mb-3 text-primary">Грузоподъёмность</h3>

          {/* Total Capacity */}
          <div className="space-y-2 mb-3">
            <label className="text-sm font-medium">Максимальный вес (кг)</label>
            <input
              type="number"
              value={tempSpecs.totalCapacityKg}
              onChange={(e) => setTempSpecs({ ...tempSpecs, totalCapacityKg: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
          </div>

          {/* Total Volume */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Максимальный объём (м³)</label>
            <input
              type="number"
              step="0.1"
              value={tempSpecs.totalCapacityM3}
              onChange={(e) => setTempSpecs({ ...tempSpecs, totalCapacityM3: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
          </div>
        </div>

        {/* Axle Limits Section */}
        <div className="pb-4">
          <h3 className="font-semibold text-sm mb-3 text-primary">Ограничения по осям</h3>

          {/* Front Axle Max */}
          <div className="space-y-2 mb-3">
            <label className="text-sm font-medium">Максимальная нагрузка передней оси (кг)</label>
            <input
              type="number"
              value={tempSpecs.frontAxleMaxKg}
              onChange={(e) => setTempSpecs({ ...tempSpecs, frontAxleMaxKg: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
          </div>

          {/* Rear Axle Max */}
          <div className="space-y-2 mb-3">
            <label className="text-sm font-medium">Максимальная нагрузка задней оси (кг)</label>
            <input
              type="number"
              value={tempSpecs.rearAxleMaxKg}
              onChange={(e) => setTempSpecs({ ...tempSpecs, rearAxleMaxKg: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
          </div>

          {/* Wheelbase */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Расстояние между осями (м)</label>
            <input
              type="number"
              step="0.1"
              value={tempSpecs.wheelbase}
              onChange={(e) => setTempSpecs({ ...tempSpecs, wheelbase: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-input border border-border rounded text-foreground"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 pt-4 border-t border-border sticky bottom-0 bg-card">
          <Button onClick={handleSave} className="flex-1 bg-primary hover:bg-primary/90">
            Сохранить
          </Button>
          <Button onClick={handleReset} variant="outline" className="flex-1 bg-transparent">
            Отменить
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
