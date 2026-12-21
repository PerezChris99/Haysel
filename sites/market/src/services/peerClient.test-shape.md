Peer catalogue response contract:
- Farm: { publisher, updatedAt?, lots: [{ id, crop, quantityTonnes, grade, unit, pricePerTonne, location, harvestDate, status }] }
- Haul: { publisher, updatedAt?, trucks: [{ id, capacityTonnes, origin, destination, pricePerTrip, availableDate, status }] }
A quote is eligible only when the crop, requested amount, lot availability, route, truck capacity and both dates match. Total = (pricePerTonne × requested tonnes) + pricePerTrip.
