# Digital Waste Tracking API - Roadmap

**Current status:** The first 'development milestone' of the service was Beta-1, completed in Sep/Oct 2026. This rollout tested basic API interactions in a sandbox environment to ensure proof of concept and identify potential issues.

The team is currently focused on **Beta-2**, with key input from software providers across a range of journey scenarios to further develop and refine the service.

## Phase 2 timeline

Phase 2 of the Digital Waste Tracking service covers waste carriers, brokers and dealers. The API releases below are the steps towards these dates. GOV.UK has the [official Phase 2 timeline](https://www.gov.uk/government/publications/digital-waste-tracking-service/digital-waste-tracking-service).

| When              | What happens                                         |
| ----------------- | ---------------------------------------------------- |
| From autumn 2026  | Private beta, UAT environment                        |
| From January 2027 | Private beta, production environment (by invitation) |
| From spring 2027  | Public beta, open to all                             |
| From October 2027 | Use of the service is mandatory                      |

<br>

## Beta-1: Contract API test

**Earliest integrated service - Sep/Oct 2026**

All POST endpoints made available, with only validation against the payload structure, no individual data item validation.

Ability to map identifiers and events to new or existing entities in your system.

1. Acknowledge waste movement
2. Acknowledge collection using Movement ID
3. Acknowledge delivery (including an array of Movement IDs)
4. Acknowledge receipt using Delivery ID

<br>

## Beta-2: Create end-to-end waste movement

**Earliest testable service - Nov 2026**

All POST endpoints amended to include full validation and conditionality against individual data items.

Ability to map data points to the DWT schema and design for curated scenarios and validation messages.

1. Report a waste movement
2. Report a collection using Movement ID
3. Report a delivery (including an array of Movement IDs)
4. Report a receipt using Delivery ID

<br>

## Beta-3: Retrieve, update and cancel

**Earliest usable service - Jan 2027**

`GET`, `PUT` and `DELETE` endpoints added for movements, collections and receipts.

Ability to design retrieval, amendment and cancellation processes in your system.

1. Retrieve, update or cancel a waste movement
2. Retrieve, update or cancel a collection
3. Retrieve, update or cancel a receipt
4. Retrieve a delivery’s details at receipt, as the receiving site

<br>

## Beta-4: Exceptions

**Future release - not yet planned in detail**

Ability to design processes for handovers and for waste that does not go as planned.

1. Report a handover between carriers
2. Retrieve, update or cancel a delivery
3. Reject waste
4. Reclassify waste
5. View what other parties have recorded
