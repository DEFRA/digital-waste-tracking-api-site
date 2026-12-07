# Digital Waste Tracking API

Digital Waste Tracking (DWT) is a UK cross-government programme to build a single digital service for tracking waste movements, ultimately replacing paper-based waste transfer notes (WTNs). Its main aims are to reduce waste crime and misclassification, improve data on how waste moves domestically to support the transition to a circular economy, and cut the administrative burden of the current fragmented, paper-based system.

To support this service, the DWT team is developing an API which will integrate with third-party solutions to create an optimised service that works for all parties, including producers, brokers, carriers/drivers and receivers of waste.

This hub includes all the current documentation relating to the API development project for software providers. It will be updated on a regular basis as the service develops.

**Note:** _The Beta DWT API is still in development and may change at any time. If we're already in touch with you as part of our private beta trial, we’ll let you know when updates occur. Or you can check back here for the latest information._

<br>

## Overview – DWT Phase 2

The new Digital Waste Tracking API is part of Phase 2 of Defra’s Digital Waste Tracking service. Phase 2 extends the responsibility for waste tracking to carriers, brokers and dealers. It moves from private beta in autumn 2026 to public beta from spring 2027, and use of the service will be mandatory from October 2027.

Phase 1 covers receivers of waste through the [Receipt of Waste API](https://www.gov.uk/guidance/report-receipt-of-waste), which many receiving sites are already using. Use of the service is mandatory for receiving sites from October 2026 in England and Wales, and from January 2027 in Scotland and Northern Ireland.

<br>

## Current status

The team is currently focused on Beta-2, with key input from software providers across a range of journey scenarios to further develop and refine the service.

The first 'development milestone' of the service was Beta-1, completed in Sep/Oct 2026. This rollout tested basic API interactions in a sandbox environment to ensure proof of concept and identify potential issues.

<br>

## Policy

Government policy on the Digital Waste Tracking service is evolving as the digital solution develops. [See the latest policy information](https://www.gov.uk/government/publications/digital-waste-tracking-service/digital-waste-tracking-service).

<br>

## Want to get involved?

Email us at [wasteuserresearch@defra.gov.uk](mailto:wasteuserresearch@defra.gov.uk)

Give us your organisation name, waste tracking software name, number of UK-based waste tracking software customers, a contact name, and email. We’ll get back to you as soon as we can.

[More about registering interest in the DWT API](https://defra.github.io/waste-tracking-service/production/api-register-as-a-software-provider/).

<br>

## Pages

- [Development roadmap](roadmap.md): where we’re going, and when we plan to get there.
- [Software provider integration guidance](software-provider-integration-guidance.md): what you’ll need to get set up on our test system.
- [Journey scenarios (beta-2)](journey-scenarios-beta-2.md): the journeys available to test.
- [API specification (beta-2)](api/openapi-beta-2.md): the endpoints, request fields and responses.
- [Problem types](problems/index.md): the errors the API returns, and how to handle them.

<br>

## Waste movement delivery events

The API will support all four significant events in the waste movement cycle:

- Arrange movement of waste (creation)
- Collection of waste (collection)
- Delivery of waste (delivery)
- Receipt of waste (receipt)

![DWT events](images/dwt-movement-delivery-events.png){ width="600" }
