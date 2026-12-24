---
title: Digital Waste Tracking API – Beta-3 journey scenarios
description: Use Beta-3 scenarios to test recording, correcting and cancelling waste movements with the Digital Waste Tracking API.
---

# Journey scenarios – Beta-3

Use these scenarios to assess how the Digital Waste Tracking (DWT) API supports your customers’ waste management processes during Private Beta.

Beta-3 builds on the journeys introduced in Beta-1 and Beta-2. It adds journeys for correcting and cancelling the records you create, and changes how deliveries and undocumented receipts are recorded. For the full list of changes, see [what's new in Beta-3](release-notes.md#beta-3).

## Choose a scenario to test

Start with the journeys that reflect your customers’ operations. The scenario identifiers show which release introduced each journey: Beta-1 (B1), Beta-2 (B2) or Beta-3 (B3).

| If your customers need to… | Scenario |
| --- | --- |
| Record a single non-hazardous waste movement | [B1A – Single non-hazardous movement](#b1a-single-non-hazardous-movement) |
| Deliver several non-hazardous movements together | [B1B – Several non-hazardous movements delivered together](#b1b-several-non-hazardous-movements-delivered-together) |
| Split waste between receiving sites | [B1C – Waste delivered to more than one receiving site](#b1c-waste-delivered-to-more-than-one-receiving-site) |
| Accept waste without a Delivery ID | [B1D – Waste received without a Delivery ID](#b1d-waste-received-without-a-delivery-id) |
| Record a hazardous waste movement | [B2A – Hazardous movement](#b2a-hazardous-movement) |
| Deliver hazardous and non-hazardous waste together | [B2B – Hazardous and non-hazardous movements delivered together](#b2b-hazardous-and-non-hazardous-movements-delivered-together) |
| Associate several movements with the same job | [B2C – Linking related movements](#b2c-linking-related-movements) |
| Correct or cancel a record | [B3A – Permitted updates](#b3a-permitted-updates) |
| Deal with waste that does not match its description | [B3B – Waste does not match its description at collection](#b3b-waste-does-not-match-its-description-at-collection) |

## Before testing

To understand the waste movement lifecycle, identifiers and business rules, use the [integration guidance](software-provider-integration-guidance.md).

Compare the information your software captures with the [Beta-3 API specification](api/openapi-beta-3.md) and [schema explorer](schemas/beta-3.md).

For each relevant journey, use representative test data to assess whether the required information is available at each event, whether your software can manage the returned identifiers and whether the workflow reflects your customers’ operations. Review validation errors using the [problem types](problems/index.md).

If you need access to UAT, see how to [participate in Private Beta](participate-in-private-beta.md).

## B1A - Single non-hazardous movement

A waste movement is made up of 4 events:

1. Create the movement with `POST /movements`. This returns a Movement ID.
2. Record the collection with `POST /movements/{movementId}/collection`.
3. Record the delivery with `POST /deliveries`. This returns a Delivery ID.
4. Record the receipt with `POST /deliveries/{deliveryId}/receipt`.

You need a valid Movement ID to record a collection or a delivery.

![Single movement](./images/dwt-scenario-01-single-movement.png)

**What to validate:** Check whether your software can retain the Movement ID across creation, collection and delivery, associate the returned Delivery ID with the movement, and make that identifier available for receipt.

## B1B - Several non-hazardous movements delivered together

You can deliver several non-hazardous movements to a receiving site in one delivery. To do this, list all their Movement IDs when you call `POST /deliveries`. This returns one new Delivery ID for the whole group.

The receiving site uses this Delivery ID to record the receipt, using `POST /deliveries/{deliveryId}/receipt`.

![Several movements, one delivery](./images/dwt-scenario-02-several-movements-one-delivery.png)

**What to validate:** Check whether your software can associate several Movement IDs with one delivery and make the returned Delivery ID available to the receiving site.

## B1C - Waste delivered to more than one receiving site

Waste from one or more movements can be split between more than one receiving site. List the Movement IDs when you call `POST /deliveries`. Each receiving site then records its own receipt against the Delivery ID, using `POST /deliveries/{deliveryId}/receipt`.

![More than one receiving site](./images/dwt-scenario-03-more-than-one-receiving-site.png)

**What to validate:** Check how your software represents waste split between receiving sites and associates each receipt with the relevant delivery. Share any gaps between this scenario and your customers’ actual processes.

## B1D - Waste received without a Delivery ID

A receiving site can accept waste that arrives without a Delivery ID. Record the receipt with `POST /receipts`, and explain why there’s no Delivery ID in `reasonForNoDeliveryId`.

This returns an undocumented receipt ID, which identifies the receipt itself. Use it to read, correct or cancel the receipt at `/receipts/{undocumentedReceiptId}`. In Beta-2, this request returned a Delivery ID instead.

![Received without delivery ID](./images/dwt-scenario-04-received-without-delivery-id-beta-3.png)

**What to validate:** Check whether your receiving-site workflow can record a receipt without an existing Delivery ID, capture the reason and retain the undocumented receipt ID returned by the API.

## B2A - Hazardous movement

A movement is hazardous if any of its waste items declares hazardous properties (`classification.hazardous.isPresent` is `true`) when you create it with `POST /movements`. The European Waste Catalogue (EWC) codes do not decide this. The movement stays hazardous for all 4 events.

Record its delivery with `POST /movements/{movementId}/haz-delivery`, not `POST /deliveries`. This returns a Delivery ID, which is the same code as the initial Movement ID. Use it to record the receipt in the usual way.

A hazardous movement has only one delivery. If you send the same request again, for example after a timeout, it succeeds and nothing more is recorded. If you send a different one, you get `409 Conflict`.

![Hazardous movement](./images/dwt-scenario-05-hazardous-movement.png)

**What to validate:** Check whether your software captures hazardous properties at creation, sends hazardous deliveries to the hazardous delivery endpoint and handles the Delivery ID being the same as the Movement ID.

## B2B - Hazardous and non-hazardous movements delivered together

You can deliver hazardous and non-hazardous movements on the same trip, but you record them separately:

- use one `POST /deliveries` request for all the non-hazardous movements together, which returns one new Delivery ID
- use one `POST /movements/{movementId}/haz-delivery` request for each hazardous movement, which returns a Delivery ID that is the same as its initial Movement ID

If you include a hazardous movement in `POST /deliveries`, you get `400 Bad Request` and nothing is recorded. The response tells you which movements are hazardous.

Give the receiving site every Delivery ID. Hazardous movements cannot be grouped with other movements for receipt.

![Hazardous and non-hazardous together](./images/dwt-scenario-06-hazardous-and-non-hazardous-together-beta-3.png)

**What to validate:** Check whether your software can split a mixed load into one non-hazardous delivery and a separate delivery for each hazardous movement, and pass every Delivery ID to the receiving site.

## B2C - Linking related movements

Some jobs need more than one movement, for example when waste is removed over several trips.

To link these movements, add the same reference to each one when you create it with `POST /movements`.

![Linking related movements](./images/dwt-scenario-08-linking-related-movements.png)

**What to validate:** Check whether your software can use a consistent reference across movements belonging to the same job, including where the waste is removed over several trips.

## B3A - Permitted updates

You can correct a movement, a collection or a receipt after you’ve recorded it. Use the `PUT` endpoint for that event:

- `PUT /movements/{movementId}` to correct the movement
- `PUT /movements/{movementId}/collection` to correct the collection
- `PUT /deliveries/{deliveryId}/receipt` to correct the receipt
- `PUT /receipts/{undocumentedReceiptId}` to correct an undocumented receipt

Each `PUT` sends the whole event again, in the same format as the `POST`, with an `x-reason` header saying why you’re changing it.

Each correction creates a new version of the event (V2). The original (V1) is kept, so there’s a full history of what was submitted.

You cannot correct a delivery. If you recorded a non-hazardous delivery in error, cancel it with `DELETE /deliveries/{deliveryId}` and record it again with `POST /deliveries`, which returns a new Delivery ID. You can do this even after a receipt has been recorded against it. You cannot cancel the delivery of a hazardous movement.

To cancel an event you recorded in error, send a `DELETE` to the same path, with an `x-reason` header saying why. A cancellation is final:

- after you cancel a movement or a delivery, requests to its path return `410 Gone`
- after you cancel a collection or a receipt, requests to its path return `404 Not Found`, and you can record a new one

![Permitted updates](./images/dwt-scenario-09-permitted-updates.png)

**What to validate:** Check whether your software can send a correction or cancellation with a reason, keep track of which version of each event is current, and handle a non-hazardous delivery being replaced under a new Delivery ID.

## B3B - Waste does not match its description at collection

Only the organisation that created a movement can change the description of its waste. You cannot change the waste description when you record a collection.

If the waste does not match its description, the carrier must tell the organisation that created the movement so they can correct it with `PUT /movements/{movementId}`. The collection is then recorded against the same Movement ID.

![Waste does not match description](./images/dwt-scenario-10-waste-does-not-match-description.png)

**What to validate:** Check how your software lets a carrier report a mismatch to the organisation that created the movement, and whether that organisation can correct the movement before the collection is recorded.

## Feedback

We want to understand whether these journeys reflect your customers’ real waste management processes. If you find missing data, a workflow that the API does not support or an unexpected validation result, email us at [wasteuserresearch@defra.gov.uk](mailto:wasteuserresearch@defra.gov.uk).

Include the scenario identifier, the API release you tested, what you expected to happen and what happened instead. If your customers follow a different workflow, explain how it differs from the published scenario. Do not include personal or commercially sensitive data in your feedback.
