export interface CargoItem {
  id: string
  name: string
  weight: number // in kg
  volume: number // in m3
  position: "front" | "middle" | "rear"
}

export interface TruckSpecs {
  totalCapacityKg: number // 25,000 kg (25 tons)
  totalCapacityM3: number // 90 m3
  frontAxleMaxKg: number // 9,000 kg
  rearAxleMaxKg: number // 18,000 kg
  wheelbase: number // 3.0 (for weight distribution)
  lengthM: number // длина в метрах
  widthCm: number // ширина в сантиметрах
  heightCm: number // высота в сантиметрах
}

export const DEFAULT_TRUCK_SPECS: TruckSpecs = {
  totalCapacityKg: 25000,
  totalCapacityM3: 90,
  frontAxleMaxKg: 9000,
  rearAxleMaxKg: 18000,
  wheelbase: 3.0,
  lengthM: 13,
  widthCm: 245,
  heightCm: 270,
}

export function calculateTotalWeight(items: CargoItem[]): number {
  return items.reduce((sum, item) => sum + item.weight, 0)
}

export function calculateTotalVolume(items: CargoItem[]): number {
  return items.reduce((sum, item) => sum + item.volume, 0)
}

export function calculateWeightByPosition(items: CargoItem[], position: "front" | "middle" | "rear"): number {
  return items.filter((item) => item.position === position).reduce((sum, item) => sum + item.weight, 0)
}

export interface AxleLoad {
  front: number
  rear: number
}

export function calculateAxleLoads(items: CargoItem[], specs: TruckSpecs = DEFAULT_TRUCK_SPECS): AxleLoad {
  const totalWeight = calculateTotalWeight(items)

  // Weight distribution based on position
  const frontWeight = calculateWeightByPosition(items, "front")
  const middleWeight = calculateWeightByPosition(items, "middle")
  const rearWeight = calculateWeightByPosition(items, "rear")

  // Distribute middle weight proportionally (front gets 30%, rear gets 70%)
  const middleToFront = middleWeight * 0.3
  const middleToRear = middleWeight * 0.7

  const frontAxleLoad = frontWeight + middleToFront
  const rearAxleLoad = rearWeight + middleToRear

  return {
    front: Math.round(frontAxleLoad),
    rear: Math.round(rearAxleLoad),
  }
}

export interface LoadStatus {
  total: {
    weight: number
    capacity: number
    percentage: number
    status: "ok" | "warning" | "danger"
  }
  volume: {
    volume: number
    capacity: number
    percentage: number
    status: "ok" | "warning" | "danger"
  }
  frontAxle: {
    load: number
    max: number
    percentage: number
    status: "ok" | "warning" | "danger"
  }
  rearAxle: {
    load: number
    max: number
    percentage: number
    status: "ok" | "warning" | "danger"
  }
}

export function getLoadStatus(items: CargoItem[], specs: TruckSpecs = DEFAULT_TRUCK_SPECS): LoadStatus {
  const totalWeight = calculateTotalWeight(items)
  const totalVolume = calculateTotalVolume(items)
  const axleLoads = calculateAxleLoads(items, specs)

  const getStatus = (current: number, max: number): "ok" | "warning" | "danger" => {
    const percentage = (current / max) * 100
    if (percentage >= 100) return "danger"
    if (percentage >= 85) return "warning"
    return "ok"
  }

  return {
    total: {
      weight: totalWeight,
      capacity: specs.totalCapacityKg,
      percentage: Math.round((totalWeight / specs.totalCapacityKg) * 100),
      status: getStatus(totalWeight, specs.totalCapacityKg),
    },
    volume: {
      volume: Math.round(totalVolume * 100) / 100,
      capacity: specs.totalCapacityM3,
      percentage: Math.round((totalVolume / specs.totalCapacityM3) * 100),
      status: getStatus(totalVolume, specs.totalCapacityM3),
    },
    frontAxle: {
      load: axleLoads.front,
      max: specs.frontAxleMaxKg,
      percentage: Math.round((axleLoads.front / specs.frontAxleMaxKg) * 100),
      status: getStatus(axleLoads.front, specs.frontAxleMaxKg),
    },
    rearAxle: {
      load: axleLoads.rear,
      max: specs.rearAxleMaxKg,
      percentage: Math.round((axleLoads.rear / specs.rearAxleMaxKg) * 100),
      status: getStatus(axleLoads.rear, specs.rearAxleMaxKg),
    },
  }
}

export function getOptimizationTips(status: LoadStatus): string[] {
  const tips: string[] = []

  if (status.frontAxle.status === "danger") {
    tips.push("⚠️ Передняя ось перегружена! Переместите тяжёлый груз в заднюю часть.")
  } else if (status.frontAxle.status === "warning") {
    tips.push("🔔 Передняя ось близка к пределу. Рассмотрите перемещение груза в заднюю часть.")
  }

  if (status.rearAxle.status === "danger") {
    tips.push("⚠️ Задняя ось перегружена! Переместите груз в переднюю часть.")
  } else if (status.rearAxle.status === "warning") {
    tips.push("🔔 Задняя ось близка к пределу. Рассмотрите перемещение груза в переднюю часть.")
  }

  if (status.total.status === "danger") {
    tips.push("⚠️ Общий вес превышает грузоподъёмность! Удалите часть груза.")
  } else if (status.total.status === "warning") {
    tips.push("🔔 Приближаетесь к максимальному весу.")
  }

  if (status.volume.status === "danger") {
    tips.push("⚠️ Объём превышен! Удалите или сожмите груз.")
  } else if (status.volume.status === "warning") {
    tips.push("🔔 Объём приближается к пределу.")
  }

  if (tips.length === 0) {
    tips.push("✅ Загрузка оптимальна! Все параметры в пределах безопасности.")
  }

  return tips
}
