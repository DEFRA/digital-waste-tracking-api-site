---
title: Digital Waste Tracking API – Beta-2 journey scenarios
description: Use Beta-2 scenarios to test waste creation, collection, delivery and receipt journeys with the Digital Waste Tracking API.
---

# Journey scenarios – Beta-2

Use these scenarios to assess how the Digital Waste Tracking (DWT) API supports your customers’ waste management processes during Private Beta.

Beta-2 builds on the journeys introduced in Beta-1 and supports recording a waste movement from start to finish, with input validation on every request. For the current development status and to confirm which release you can access in UAT before testing, check the [development roadmap](roadmap.md).

## Choose a scenario to test

Start with the journeys that reflect your customers’ operations. The scenario identifiers distinguish journeys introduced in Beta-1 (B1) from those introduced in Beta-2 (B2).

| If your customers need to… | Scenario |
| --- | --- |
| Record a single non-hazardous waste movement | [B1A – Single non-hazardous movement](#b1a-single-non-hazardous-movement) |
| Deliver several non-hazardous movements together | [B1B – Several non-hazardous movements delivered together](#b1b-several-non-hazardous-movements-delivered-together) |
| Split waste between receiving sites | [B1C – Waste delivered to more than one receiving site](#b1c-waste-delivered-to-more-than-one-receiving-site) |
| Accept waste without a Delivery ID | [B1D – Waste received without a Delivery ID](#b1d-waste-received-without-a-delivery-id) |
| Record a hazardous waste movement | [B2A – Hazardous movement](#b2a-hazardous-movement) |
| Deliver hazardous and non-hazardous waste together | [B2B – Hazardous and non-hazardous movements delivered together](#b2b-hazardous-and-non-hazardous-movements-delivered-together) |
| Associate several movements with the same job | [B2C – Linking related movements](#b2c-linking-related-movements) |

## Before testing

To understand the waste movement lifecycle, identifiers and business rules, use the [integration guidance](software-provider-integration-guidance.md). 

Compare the information your software captures with the [Beta-2 API specification](api/openapi-beta-2.md) and [schema explorer](schemas/beta-2.md).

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

A receiving site can accept waste that arrives without a Delivery ID. Record the receipt with `POST /receipts`, and explain why there’s no Delivery ID in `reasonForNoDeliveryId`. This returns a new Delivery ID for the receipt.

![Received without delivery ID](./images/dwt-scenario-04-received-without-delivery-id.png)

**What to validate:** Check whether your receiving-site workflow can record a receipt without an existing Delivery ID, capture the reason and retain the new identifier returned by the API.

## B2A - Hazardous movement

A movement is hazardous if any of its waste items declares hazardous properties (`classification.hazardous.isPresent` is `true`) when you create it with `POST /movements`. The European Waste Catalogue (EWC) codes do not decide this. The movement stays hazardous for all 4 events.

When you record the delivery, `POST /deliveries` still returns a Delivery ID, however this is the same code as the initial Movement ID. Use it to record the receipt in the usual way.

![Hazardous movement](./images/dwt-scenario-05-hazardous-movement.png)

**What to validate:** Check whether your software captures hazardous properties at creation and handles the Delivery ID being the same as the Movement ID.

## B2B - Hazardous and non-hazardous movements delivered together

You can include hazardous and non-hazardous movements in the same `POST /deliveries` request. The response gives you:

- one new Delivery ID for all the non-hazardous movements together
- one Delivery ID for each hazardous movement, which is the same as its initial Movement ID

Hazardous movements cannot be grouped with other hazardous movements for receipt.

![Hazardous and non-hazardous together](./images/dwt-scenario-06-hazardous-and-non-hazardous-together.png)

**What to validate:** Check whether your software can associate each returned Delivery ID with the appropriate movement or group of movements, while keeping hazardous movements separate for receipt.

## B2C - Linking related movements

Some jobs need more than one movement, for example when waste is removed over several trips.

To link these movements, add the same reference to each one when you create it with `POST /movements`.

![Linking related movements](./images/dwt-scenario-08-linking-related-movements.png)

**What to validate:** Check whether your software can use a consistent reference across movements belonging to the same job, including where the waste is removed over several trips.

## Feedback

We want to understand whether these journeys reflect your customers’ real waste management processes. If you find missing data, a workflow that the API does not support or an unexpected validation result, email us at [wasteuserresearch@defra.gov.uk](mailto:wasteuserresearch@defra.gov.uk).

Include the scenario identifier, the API release you tested, what you expected to happen and what happened instead. If your customers follow a different workflow, explain how it differs from the published scenario. Do not include personal or commercially sensitive data in your feedback.
