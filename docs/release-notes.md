---
title: Digital Waste Tracking Phase 2 – What's new
description: Find out what's changed in the Phase 2 API in each Private Beta release, including breaking changes.
---

# What's new

This page lists the changes to the Phase 2 API in each Private Beta release, newest first. For planned releases, see the [development roadmap](roadmap.md).

## Beta-3

**Latest release** · [Beta-3 API specification](api/openapi-beta-3.md) · [Beta-3 schema explorer](schemas/beta-3.md) · [Beta-3 journey scenarios](journey-scenarios-beta-3.md)

### Changes that may affect your integration

!!! Warning "Breaking changes from Beta-2"

    Check these 2 changes before you move from Beta-2 to Beta-3.

**One delivery per request.** In Beta-2, one `POST /deliveries` request could record hazardous and non-hazardous waste together and return several Delivery IDs. In Beta-3, each request records one delivery:

- non-hazardous Movements are delivered together with `POST /deliveries`, under a new Delivery ID
- each hazardous Movement is delivered on its own with the new `POST /movements/{movementId}/haz-delivery` endpoint, and its Delivery ID is the same as its Movement ID

If you include a hazardous Movement in `POST /deliveries`, you get `400 Bad Request` and nothing is recorded. See [B2B – Hazardous and non-hazardous movements delivered together](journey-scenarios-beta-3.md#b2b-hazardous-and-non-hazardous-movements-delivered-together).

**Undocumented receipts have their own ID.** A receipt for waste that arrived without a Delivery ID (for example, under the paper-based system) used to be given a Delivery ID. It now gets an undocumented receipt ID. Use this ID to read, correct or cancel the receipt.

### Read, correct and cancel your records

Earlier releases only let you create records. You can now:

| Record               | Read | Correct | Cancel             |
| -------------------- | ---- | ------- | ------------------ |
| Movement             | Yes  | Yes     | Yes                |
| Collection           | Yes  | Yes     | Yes                |
| Delivery             | Yes  | No      | Non-hazardous only |
| Receipt              | Yes  | Yes     | Yes                |
| Undocumented receipt | Yes  | Yes     | Yes                |

You must give a reason when you correct or cancel a record.

You can't correct a Delivery. To fix a non-hazardous Delivery, you'll need to cancel it and record a new one. A hazardous Delivery can't be corrected or cancelled – once recorded, it's permanent.

### Who can see what

There are 2 ways to look up a record.

**Full records – your own organisation only.** You can read the full record of any Movement, Collection, Delivery or Receipt your organisation created, unless it's been cancelled. A full record includes the details of the organisations and sites involved. If another organisation requests one of your records, it gets `404 Not Found`.

**Journey details – anyone with the ID.** Anyone using the API can look up a Movement or Delivery if they know its ID, no matter who created it, with `GET /info/movement-details/{movementId}` or `GET /info/delivery-details/{deliveryId}`. The response shows the type of waste and what happened to it – when it was collected, delivered and received, and how it was treated. It leaves out anything that identifies an organisation or a place, such as producer, carrier and receiver details, sites and supporting references.

What the journey details include depends on what you look up:

- a request for a Movement's journey details covers the whole journey, including any cancelled Collections or Receipts, and still works if the Movement has been cancelled
- a request for a Delivery's journey details doesn't show which Movements were in the Delivery

### How IDs and records behave

**Cancelled IDs still work further along the chain.** Movement IDs and Delivery IDs are passed from one party to the next, so cancelling one doesn't block the next step. Waste can still be collected and delivered under a cancelled Movement ID, and received under a cancelled Delivery ID. A carrier won't be turned away at the delivery site because someone cancelled the Movement earlier.

The one exception is a cancelled hazardous Movement, which can't be delivered.

**One Collection per Movement, one Receipt per Delivery.** If you try to record a second, different one, it will be rejected. You'll need to correct the existing record instead. If you cancel a Collection or Receipt, you can record a new one in its place.

**Safe to retry.** If the same request is sent twice (for example, after a timeout), the second one succeeds without recording anything twice.

### Validation changes

The API now accepts:

- SEPA consignment codes with 6 to 8 digits
- NIEA permit numbers in the formats 'WML 99/999 LN/99/999/A' and 'WML 99/999 LN/99/999/CM'
- 'fixed conveyance' as a carrier's reason for having no registration number

## Beta-2

**Completed: November 2026** · [Beta-2 API specification](api/openapi-beta-2.md) · [Beta-2 schema explorer](schemas/beta-2.md)

Beta-2 extended the POST endpoints to validate individual data items and conditional requirements across the waste movement lifecycle. See the [Beta-2 journey scenarios](journey-scenarios-beta-2.md).

## Beta-1

**Completed: September to October 2026** · [Beta-1 API specification](api/openapi-beta-1.md) · [Beta-1 schema explorer](schemas/beta-1.md)

Beta-1 introduced POST endpoints for waste movements, collections, deliveries and receipts. Validation was limited to the structure of the payload, rather than individual data items.
