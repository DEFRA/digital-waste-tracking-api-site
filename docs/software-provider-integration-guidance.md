---
title: Digital Waste Tracking API – Software provider integration guidance
description: Guidance for software providers mapping their systems to the Phase 2 API, preparing integrations and testing waste movement workflows in UAT.
---

# Integration guidance

This guide helps software providers assess how Phase 2 of Digital Waste Tracking (DWT) fits with their existing software and customers’ waste management processes. Use it during Private Beta to understand the API, prepare your software and test relevant business workflows ahead of Public Beta.

<!-- prettier-ignore -->
!!! note "Draft guidance"
    The API and this guidance are evolving during Private Beta. Check the development roadmap for the latest published information.

## 1. Introduction

### Before you start

If you're not yet taking part in Phase 2 Private Beta, find out how to [participate in Private Beta](participate-in-private-beta.md). 

If you're already participating, confirm your access to UAT and the API release available for testing with the DWT team.

If you're integrating with the existing Phase 1 Receipt of Waste service, use the [Digital Waste Tracking Developer Guide](https://defra.github.io/waste-tracking-service/production/).

### Preparing your software

Start by that considering your customers’ operations and select the appropriate [journey scenarios](journey-scenarios-beta-2.md). 

Consider which organisations your software supports, how they record waste movements today and when information becomes available to them.

Use the API specification and schema explorer to compare the data required by DWT with the data your software already captures. Identify gaps before deciding how to implement the integration.

| Area to assess | Questions to consider |
| --- | --- |
| **Data availability** | Does your software already capture the required information? Who provides it, and at which point in the waste movement? |
| **Data mapping** | How do your existing records map to the API fields, including mandatory and conditional requirements? |
| **Identifiers** | How will your software store and associate Movement IDs and Delivery IDs with existing records? |
| **Business workflows** | Do your customers’ processes support the events they need to record? How is information shared between organisations? |
| **Validation** | How will your software handle API errors and help users identify and correct data issues? |

Use the lifecycle and business rules below to inform this assessment. Successful API connectivity alone does not demonstrate that the integration supports your customers’ operations.

## 2. Service overview

![DWT events](images/dwt-movement-delivery-events.png){ width="600" }

### 2.1 Lifecycle stages

The API is organised around four stages:

| Stage | What happens |
| --- | --- |
| Creation | Movement created; estimated details declared; Movement ID generated |
| Collection | Carrier/driver records the collection against a Movement ID |
| Delivery | Driver records delivery and declares the Movement ID in scope; Delivery ID generated |
| Receipt | Receiving site records acceptance of the waste against the Delivery ID |

### 2.2 Actors

- **Producer / Controller (EA term)** – the organisation whose waste is being moved
- **Broker / Controller (EA term)** – arranges the movement on behalf of a producer or receiver
- **Carrier / Transporter (EA term)** – the organisation licensed to transport the waste; may operate through a **Driver** as the field-level user recording events in real time
- **Receiver** – the site accepting the waste for treatment, disposal or recovery

### 2.3 Core identifiers

- **Waste Movement ID** – `movementId` is the primary record of an intended waste movement, created before the waste moves
- **Waste Delivery ID** – `deliveryId` is the record created at delivery; a single Delivery ID can bundle one or more Movement IDs together

## 3. API reference

Use the [Beta-2 API specification](api/openapi-beta-2.md) for endpoints, request fields and responses, and the [schema explorer](schemas/beta-2.md) to explore the data structure. For API errors, see [problem types](problems/index.md).

The API contract may change during Private Beta. To confirm which release is available in UAT before testing, check the [development roadmap](roadmap.md). 

## 4. Business rules and data reconciliation

### 4.1 Collection cardinality

One collection entry per physical collection event, even where loads are later combined at delivery.

### 4.2 Movement-to-delivery cardinality

Many Movement IDs can be linked to a single Delivery ID at delivery; a Delivery ID always originates from exactly one delivery event.

## 5. Testing your integration

Use the [Beta-2 journey scenarios](journey-scenarios-beta-2.md) to test the workflows that apply to your customers in UAT. Start with a representative end-to-end scenario, then explore other relevant scenarios, including movements that are consolidated or split where applicable.

Check whether the data is available at the point it is needed, how identifiers link the events, and whether your software can handle the validation responses. Use representative test data to assess the workflow, not just whether individual API calls succeed.

### Share your findings

If you identify missing data, difficulties mapping existing records, unsupported business scenarios or unexpected API responses, share your findings with the DWT team. Describe the business context, the API version you tested, what you expected to happen and what actually happened. Do not include personal data or credentials in your feedback.

For the contact route, see [Participate in Private Beta](participate-in-private-beta.md).

For planned changes as we prepare for Public Beta, see [Development roadmap](roadmap.md).

## Appendix A: glossary

| Term | Meaning |
| --- | --- |
| **DWT** | Digital Waste Tracking – the digital service this API supports |
| **EA** | Environment Agency |
| **EWC** | European Waste Catalogue – the code list used to classify waste type |
| **HWCN** | Hazardous Waste Consignment Note – the paper record DWT replaces for hazardous waste |
| **POPs** | Persistent organic pollutants – chemicals subject to additional handling and reporting rules |
| **Waste Movement ID** | Identifier issued when a movement is created, before waste moves |
| **Waste Delivery ID** | Identifier issued at delivery; can link multiple Movement IDs together |
| **WTN** | Waste Transfer Note – the paper record DWT replaces for non-hazardous waste |

## Appendix B: endpoint quick reference

| Method   | Path                                 |
| -------- | ------------------------------------ |
| **POST** | `/movements`                         |
| **POST** | `/movements/{movementId}/collection` |
| **POST** | `/deliveries`                        |
| **POST** | `/deliveries/{deliveryId}/receipt`   |
| **POST** | `/receipts`                          |
