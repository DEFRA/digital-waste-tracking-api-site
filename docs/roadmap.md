---
title: Digital Waste Tracking Phase 2 – Development roadmap
description: Follow the Phase 2 API milestones, current Beta development and planned releases for Digital Waste Tracking.
---

# Development roadmap

This roadmap explains how the **Phase 2 Digital Waste Tracking API** is being developed during Private Beta and what software providers can prepare for ahead of Public Beta.

## Where we are now

We're in Private Beta. Our current development focus is **Beta-2**, which supports end-to-end waste movement reporting with validation of individual data items and conditional requirements.

If you're participating in Private Beta, use the [Beta-2 API specification](api/openapi-beta-2.md) and [journey scenarios](journey-scenarios-beta-2.md) to assess how the API supports your existing software and customers' workflows. If you're new to Phase 2, find out how to [participate in Private Beta](participate-in-private-beta.md).

!!! note

    The API is still in development. A published specification does not necessarily mean that a release is available in UAT. Confirm access and release availability with the DWT team before testing.

## Phase 2 programme timeline

Phase 2 covers waste carriers, brokers and dealers. The API development milestones below support the transition through Private Beta to Public Beta.

| When              | Programme milestone                        |
| ----------------- | ------------------------------------------ |
| From autumn 2026  | Private Beta in the UAT environment        |
| From January 2027 | Private Beta in production (by invitation) |
| From spring 2027  | Public Beta, open to all                   |
| From October 2027 | Mandatory use of the service               |

For the latest policy information, see the [official Phase 2 timeline on GOV.UK](https://www.gov.uk/government/publications/digital-waste-tracking-service/digital-waste-tracking-service).

As Phase 2 moves into Public Beta, guidance will become part of the [Digital Waste Tracking Developer Guide](https://defra.github.io/waste-tracking-service/production/).

## API development milestones

These milestones describe how the API is evolving. Planned dates and capabilities may change during Private Beta.

### Beta-1: Contract API test

**Completed: September to October 2026**

Beta-1 introduced all POST endpoints for acknowledging waste movements, collections, deliveries and receipts. Validation was limited to the structure of the payload, rather than individual data items.

This milestone allowed software providers to assess how Movement IDs, Delivery IDs and events map to new or existing entities in their systems. See the [Beta-1 API specification](api/openapi-beta-1.md) for the earlier contract.

### Beta-2: Create end-to-end waste movement

**Current development focus – milestone: November 2026**

Beta-2 extends the POST endpoints to validate individual data items and conditional requirements across the waste movement lifecycle.

| Capability              | Identifier used       |
| ----------------------- | --------------------- |
| Report a waste movement |                       |
| Report a collection     | Movement ID           |
| Report a delivery       | Array of Movement IDs |
| Report a receipt        | Delivery ID           |

Use this milestone to assess whether your software captures the required data, how that data maps to the DWT schema, and how your software handles validation messages and relevant business scenarios.

See the [Beta-2 API specification](api/openapi-beta-2.md), [schema explorer](schemas/beta-2.md) and [journey scenarios](journey-scenarios-beta-2.md).

### Beta-3: Retrieve, update and cancel

**Planned: January 2027**

Beta-3 is planned to introduce GET, PUT and DELETE endpoints for movements, collections and receipts. Receiving sites will also be able to retrieve delivery details at receipt.

Consider how your software currently retrieves, amends and cancels waste records, and how these processes could work with the planned API capabilities.

### Beta-4: Exceptions

**Future release – not yet planned in detail**

Beta-4 is intended to support handovers between carriers and situations where waste does not move as planned. Planned capabilities include retrieving, updating or cancelling deliveries, rejecting or reclassifying waste, and viewing what other parties have recorded.

These capabilities are not confirmed as available for testing. Consider which exceptions occur in your customers' operations and share relevant examples with the DWT team.

## Preparing for upcoming releases

During Private Beta, focus on validating your customers' real business workflows as well as the API contract. To assess your data and integration requirements, use the [integration guidance](software-provider-integration-guidance.md).

If you identify missing data, unsupported scenarios or changes that may affect your integration, share your feedback at [wasteuserresearch@defra.gov.uk](mailto:wasteuserresearch@defra.gov.uk).
