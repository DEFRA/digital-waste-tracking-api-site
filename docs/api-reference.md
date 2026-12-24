---
title: Digital Waste Tracking Phase 2 – API reference
description: Compare Beta-1, Beta-2 and Beta-3 specifications, schema explorers and error guidance for the Digital Waste Tracking Phase 2 API.
---

# API reference

Use this reference to develop and test your Phase 2 integration during Private Beta:

- **The API specification** describes the endpoints, requests and responses
- **The schema explorer** helps you understand the data requirements and check example payloads against the schemas
- **Problem types** explain how to handle API errors

## Choose an API version

Beta-3 is the latest release. Start with this version when assessing the API against your customers’ business processes. For what's changed since Beta-2, including breaking changes, see [what's new](release-notes.md#beta-3).

| API version | API specification | Schema explorer |
| --- | --- | --- |
| Beta-3 | [Beta-3 API specification](api/openapi-beta-3.md) | [Beta-3 schema explorer](schemas/beta-3.md) |

Beta-2 and Beta-1 remain available as reference material for earlier milestones:

[Beta-2 API specification](api/openapi-beta-2.md) | [Beta-2 schema explorer](schemas/beta-2.md)

[Beta-1 API specification](api/openapi-beta-1.md) | [Beta-1 schema explorer](schemas/beta-1.md)

!!! note

    A specification may be published but that does not necessarily mean its API version is available in UAT. You'll need to confirm release availability and access with the Digital Waste Tracking (DWT) team before you start testing:

    - For planned changes, see the [development roadmap](roadmap.md).
    - For access guidance, see [how to participate in Private Beta](participate-in-private-beta.md).

## Use the API specification and schema explorer

Use the specification to identify the endpoints as well as the request and response structures for your integration. Use the schema explorer to inspect the relevant schemas. To check a payload against a schema, select **`Try it`** .

A successful schema check does not replace testing against the API in UAT.

For guidance on mapping your existing data and testing real business workflows, see the [integration guidance](software-provider-integration-guidance.md) and [Beta-3 journey scenarios](journey-scenarios-beta-3.md).

## Handling API errors

For error response formats, validation errors and guidance on handling failures, see [problem types](problems/index.md).

Include the request ID if you contact the team about an API error.

## Receipt of Waste (Phase 1)

The [Receipt of Waste schema explorer](schemas/receipt-of-waste.md) is available for reference. For guidance on integrating with the existing production service, use the [Digital Waste Tracking Developer Guide](https://defra.github.io/waste-tracking-service/production/).
