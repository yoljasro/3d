"use client"

import { useState } from "react"
import CargoForm from "@/components/cargo-form"
import CargoVisualizer from "@/components/cargo-visualizer"
import DashboardPanel from "@/components/dashboard-panel"
import AxleMonitor from "@/components/axle-monitor"
import OptimizationAlerts from "@/components/optimization-alerts"
import TruckSettings from "@/components/truck-settings"
import { DEFAULT_TRUCK_SPECS, type CargoItem, type TruckSpecs } from "@/lib/cargo-calculations"

export default function Home() {
  const [cargoItems, setCargoItems] = useState<CargoItem[]>([])
  const [selectedCargo, setSelectedCargo] = useState<string | null>(null)
  const [truckSpecs, setTruckSpecs] = useState<TruckSpecs>(DEFAULT_TRUCK_SPECS)

  const addCargo = (item: Omit<CargoItem, "id">) => {
    const newItem: CargoItem = {
      ...item,
      id: Date.now().toString(),
    }
    setCargoItems([...cargoItems, newItem])
    setSelectedCargo(newItem.id)
  }

  const removeCargo = (id: string) => {
    setCargoItems(cargoItems.filter((item) => item.id !== id))
    if (selectedCargo === id) {
      setSelectedCargo(null)
    }
  }

  const updateCargo = (id: string, updates: Partial<CargoItem>) => {
    setCargoItems(cargoItems.map((item) => (item.id === id ? { ...item, ...updates } : item)))
  }

  const moveCargo = (id: string, position: "front" | "middle" | "rear") => {
    setCargoItems(cargoItems.map((item) => (item.id === id ? { ...item, position } : item)))
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded flex items-center justify-center">
              <span className="text-primary-foreground font-bold">CL</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-balance">Cargo Loader 3D</h1>
              <p className="text-muted-foreground text-sm">Профессиональный оптимизатор загрузки</p>
            </div>
          </div>
          <TruckSettings specs={truckSpecs} onSpecsChange={setTruckSpecs} />
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Top Alert System */}
        <div className="mb-6">
          <OptimizationAlerts items={cargoItems} specs={truckSpecs} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left Sidebar - Form */}
          <div>
            <CargoForm onAddCargo={addCargo} />
          </div>

          {/* Center Column - 3D Visualization */}
          <div>
            <CargoVisualizer
              items={cargoItems}
              selectedId={selectedCargo}
              onSelectItem={setSelectedCargo}
              onMoveItem={moveCargo}
            />
          </div>

          {/* Right Column - Monitoring & Dashboard */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <AxleMonitor items={cargoItems} specs={truckSpecs} />
            </div>
            <DashboardPanel
              items={cargoItems}
              onRemoveItem={removeCargo}
              onUpdateItem={updateCargo}
              selectedId={selectedCargo}
              specs={truckSpecs}
            />
          </div>
        </div>
      </div>
    </main>
  )
}
