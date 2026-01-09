import { object, string, minLength, number, coerce, array } from "valibot";

export const offsetSchema = object({
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  offpurchaseMetricTons: coerce(number(), Number),
});

export const pgSchema = object({
  gas: string([minLength(1, "gas is required")]),
  // gasGwp: string([minLength(1, "gasGwp is required")]),
  purchaseAmountInLb: coerce(number(), Number),
});

export const wasteSchema = object({
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  wasteMaterial: string([minLength(1, "wasteMaterial is required")]),
  disposalMethod: string([minLength(1, "disposalMethod is required")]),
  units: string([minLength(1, "units is required")]),
  wasteWeight: coerce(number(), Number),
});

export const mobileSchema = object({
  fuelUsage: coerce(number(), Number),
  vehicleYear: coerce(number(), Number),
  onRoadNonRoad: string([minLength(1, "sourceId is required")]),
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceId is required")]),
  vehicleType: string([minLength(1, "sourceId is required")]),
  units: string([minLength(1, "sourceId is required")]),
  totalMiles: coerce(number(), Number),
});

export const upStramTableOneSchema = object({
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  totalMiles: coerce(number(), Number),
  vehicleType: string([minLength(1, "vehicleType is required")]),
});

export const electricSchema = object({
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  sourceAreaSqFt: coerce(number(), Number),
  gridSubReason: string([minLength(1, "eGRID Subregion is required")]),
  electricityPurchased: coerce(number(), Number),
});

export const Ac1Schema = object({
  gas: string([minLength(1, "gas is required")]),
  inventoryChange: coerce(number(), Number),
  transferredAmount: coerce(number(), Number),
  capacityChange: coerce(number(), Number),
});

export const Ac3Schema = object({
  gas: string([minLength(1, "gas is required")]),
  equipmentType: string([minLength(1, "gas is required")]),
  sourceId: string([minLength(1, "gas is required")]),
  capacityOperatingUnits: coerce(number(), Number),
  disposedUnitsCapacity: coerce(number(), Number),
  newUnitsCharge: coerce(number(), Number),
});

export const fireSchema = object({
  gas: string([minLength(1, "gas is required")]),
  // gasGwp:  coerce(number(), Number),
  inventoryChange: coerce(number(), Number),
  transferredAmount: coerce(number(), Number),
  capacityChange: coerce(number(), Number),
});

export const fireSchema2 = object({
  gas: string([minLength(1, "gas is required")]),
  // gasGwp:  coerce(number(), Number),
  // capacityChange: coerce(number(), Number),
  newUnitsCharge: coerce(number(), Number),
  newUnitsCapacity: coerce(number(), Number),
  existingUnitsRecharge: coerce(number(), Number),
  disposedUnitsCapacity: coerce(number(), Number),
  disposedUnitsRecovered: coerce(number(), Number),
});

export const fireSchema3 = object({
  gas: string([minLength(1, "gas is required")]),
  // gasGwp: coerce(number(), Number),
  equipmentType: string([minLength(1, "Equipment Type is required")]),
  unitCapacity: coerce(number(), Number),
  sourceId: string([minLength(1, "sourceId is required")]),
});

export const streamSchema = object({
  sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  fuelCombusted: string([minLength(1, "fuelType is required")]),
  steamPurchased: coerce(number(), Number),
  biolerEffiPercent: coerce(number(), Number),
  sourceAreaSqFt: coerce(number(), Number),
});
export const stationarySchema = object({
  // sourceId: string([minLength(1, "sourceId is required")]),
  sourceDescription: string([minLength(1, "sourceDescription is required")]),
  fuelCombusted: string([minLength(1, "fuelCombusted is required")]),
  fuelState: string([minLength(1, "fuelState is required")]),
  units: string([minLength(1, "units is required")]),
  sourceAreaSqFt: coerce(number(), Number),
  quantityCombusted: coerce(number(), Number),
});
