# Peer catalogue response contract

This document records the public data shape used when Market consumes catalogue information from Farm and Haul.

## Farm response

```json
{
  "publisher": "string",
  "updatedAt": "optional timestamp",
  "lots": [
    {
      "id": "string",
      "crop": "string",
      "quantityTonnes": "number",
      "grade": "string",
      "unit": "string",
      "pricePerTonne": "integer",
      "location": "string",
      "harvestDate": "date",
      "status": "string"
    }
  ]
}
```

## Haul response

```json
{
  "publisher": "string",
  "updatedAt": "optional timestamp",
  "trucks": [
    {
      "id": "string",
      "capacityTonnes": "number",
      "origin": "string",
      "destination": "string",
      "pricePerTrip": "integer",
      "availableDate": "date",
      "status": "string"
    }
  ]
}
```

## Matching and cost rule

A quote is eligible only when the crop, requested quantity, lot availability, route, truck capacity and relevant dates match the request. The displayed illustrative total is:

```text
total = (pricePerTonne × requestedTonnes) + pricePerTrip
```

The publisher is the source of each catalogue fact. Market must not invent lot identifiers, route details, capacity, prices or availability. These contracts describe the current demo fixtures; they do not turn those fixtures into live inventory.
