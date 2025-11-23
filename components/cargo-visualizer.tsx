"use client"

import type React from "react"
import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface CargoItem {
  id: string
  name: string
  weight: number
  volume: number
  position: "front" | "middle" | "rear"
  x?: number // добавляем координаты для точного размещения груза
  y?: number
}

interface CargoVisualizerProps {
  items: CargoItem[]
  selectedId: string | null
  onSelectItem: (id: string) => void
  onMoveItem: (id: string, position: "front" | "middle" | "rear") => void
}

export default function CargoVisualizer({ items, selectedId, onSelectItem, onMoveItem }: CargoVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })

  const getCompartmentBounds = (canvas: HTMLCanvasElement, compartment: "front" | "middle" | "rear") => {
    const truckX = 50
    const truckY = canvas.height / 2 - 30
    const truckWidth = canvas.width - 100
    const truckHeight = 60
    const compartmentWidth = truckWidth / 3

    let x = truckX
    if (compartment === "middle") x += compartmentWidth
    else if (compartment === "rear") x += compartmentWidth * 2

    return {
      x,
      y: truckY,
      width: compartmentWidth,
      height: truckHeight,
    }
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    ctx.fillStyle = "#0f0f0f"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    const truckX = 50
    const truckY = canvas.height / 2 - 30
    const truckWidth = canvas.width - 100
    const truckHeight = 60

    ctx.fillStyle = "#1a1a2e"
    ctx.strokeStyle = "#ff6b35"
    ctx.lineWidth = 2
    ctx.fillRect(truckX, truckY, truckWidth, truckHeight)
    ctx.strokeRect(truckX, truckY, truckWidth, truckHeight)

    ctx.strokeStyle = "#444444"
    ctx.lineWidth = 1
    const compartmentWidth = truckWidth / 3
    for (let i = 1; i < 3; i++) {
      ctx.beginPath()
      ctx.moveTo(truckX + compartmentWidth * i, truckY)
      ctx.lineTo(truckX + compartmentWidth * i, truckY + truckHeight)
      ctx.stroke()
    }

    // Wheels
    ctx.fillStyle = "#333333"
    ctx.beginPath()
    ctx.arc(truckX + 30, truckY + truckHeight + 15, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(truckX + truckWidth - 30, truckY + truckHeight + 15, 10, 0, Math.PI * 2)
    ctx.fill()

    items.forEach((item) => {
      const bounds = getCompartmentBounds(canvas, item.position)
      const cargoSize = Math.min((item.volume / 20) * 8, bounds.width - 20)
      const cargoHeight = Math.min((item.weight / 100) * 10, bounds.height - 10)

      const xPos = bounds.x + 10
      const yPos = bounds.y + bounds.height - cargoHeight - 5

      const isSelected = item.id === selectedId
      const isDragging = item.id === draggingId

      ctx.fillStyle = isDragging ? "#ffd700" : isSelected ? "#ff6b35" : "#ff8c42"
      ctx.globalAlpha = isDragging ? 1 : isSelected ? 0.9 : 0.7
      ctx.fillRect(xPos, yPos, cargoSize, cargoHeight)

      if (isSelected) {
        ctx.strokeStyle = "#ffd700"
        ctx.lineWidth = 3
        ctx.globalAlpha = 1
        ctx.strokeRect(xPos, yPos, cargoSize, cargoHeight)
      }

      ctx.globalAlpha = 1
      ctx.fillStyle = "#ffffff"
      ctx.font = "bold 11px Geist"
      ctx.fillText(`${item.weight}кг`, xPos + 3, yPos + 14)

      if (isSelected || isDragging) {
        ctx.fillStyle = "#ff6b35"
        ctx.globalAlpha = 0.5
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(xPos + 3, yPos + 4 + i * 4, 4, 2)
          ctx.fillRect(xPos + 9, yPos + 4 + i * 4, 4, 2)
        }
        ctx.globalAlpha = 1
      }
    })

    ctx.fillStyle = "#888888"
    ctx.font = "12px Geist"
    ctx.fillText("ПЕРЕДНЯЯ", truckX + 10, truckY - 10)
    ctx.fillText("СРЕДНЯЯ", truckX + compartmentWidth + 10, truckY - 10)
    ctx.fillText("ЗАДНЯЯ", truckX + compartmentWidth * 2 + 10, truckY - 10)
  }, [items, selectedId, draggingId])

  const getItemAtPosition = (x: number, y: number): string | null => {
    const canvas = canvasRef.current
    if (!canvas) return null

    for (const item of items) {
      const bounds = getCompartmentBounds(canvas, item.position)
      const cargoSize = Math.min((item.volume / 20) * 8, bounds.width - 20)
      const cargoHeight = Math.min((item.weight / 100) * 10, bounds.height - 10)

      const itemX = bounds.x + 10
      const itemY = bounds.y + bounds.height - cargoHeight - 5

      if (x >= itemX && x <= itemX + cargoSize && y >= itemY && y <= itemY + cargoHeight) {
        return item.id
      }
    }
    return null
  }

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const clickY = e.clientY - rect.top

    const itemId = getItemAtPosition(clickX, clickY)
    if (itemId) {
      setDraggingId(itemId)
      setDragOffset({ x: clickX, y: clickY })
      onSelectItem(itemId)
    }
  }

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas || !draggingId) return

    const rect = canvas.getBoundingClientRect()
    const currentX = e.clientX - rect.left
    const currentY = e.clientY - rect.top

    const truckX = 50
    const truckY = canvas.height / 2 - 30
    const truckWidth = canvas.width - 100

    if (currentX >= truckX && currentX <= truckX + truckWidth) {
      const compartmentWidth = truckWidth / 3
      const relativeX = currentX - truckX

      let newPosition: "front" | "middle" | "rear"
      if (relativeX < compartmentWidth) {
        newPosition = "front"
      } else if (relativeX < compartmentWidth * 2) {
        newPosition = "middle"
      } else {
        newPosition = "rear"
      }

      const item = items.find((i) => i.id === draggingId)
      if (item && item.position !== newPosition) {
        onMoveItem(draggingId, newPosition)
      }
    }
  }

  const handleCanvasMouseUp = () => {
    setDraggingId(null)
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-lg">3D Визуализация</CardTitle>
        <p className="text-xs text-muted-foreground mt-1">Перетяните груз между отделениями</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <canvas
          ref={canvasRef}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          className="w-full h-80 bg-slate-900 rounded cursor-grab active:cursor-grabbing border border-border"
        />
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="bg-secondary/30 p-2 rounded text-center">
            <p className="text-muted-foreground text-xs">Передняя</p>
            <p className="font-semibold text-accent">{items.filter((i) => i.position === "front").length}</p>
          </div>
          <div className="bg-secondary/30 p-2 rounded text-center">
            <p className="text-muted-foreground text-xs">Средняя</p>
            <p className="font-semibold text-accent">{items.filter((i) => i.position === "middle").length}</p>
          </div>
          <div className="bg-secondary/30 p-2 rounded text-center">
            <p className="text-muted-foreground text-xs">Задняя</p>
            <p className="font-semibold text-accent">{items.filter((i) => i.position === "rear").length}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
