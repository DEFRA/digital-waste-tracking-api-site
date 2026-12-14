---
title: Digital Waste Tracking Phase 2 – API reference
description: Compare Beta-1 and Beta-2 specifications, schema explorers and error guidance for the Digital Waste Tracking Phase 2 API.
---

# API reference

Use this reference to develop and test your Phase 2 integration during Private Beta:
- **The API specification** describes the endpoints, requests and responses
- **The schema explorer** helps you understand the data requirements and check example payloads against the schemas
- **Problem types** explains how to handle API errors.

## Choose an API version

Beta-2 is the current published development milestone. Start with this version when assessing the API against your customers’ business processes. 

| API version | API specification | Schema explorer |
| --- | --- | --- |
| Beta-2 | [Beta-2 API specification](api/openapi-beta-2.md) | [Beta-2 schema explorer](schemas/beta-2.md) |

Beta-1 remains available as reference material for the earlier contract testing milestone:

[Beta-1 API specification](api/openapi-beta-1.md) 

[Beta-1 schema explorer](schemas/beta-1.md) |

A published specification does not necessarily mean the API version is available in UAT. You'll need to confirm release availability and access with the Digital Waste Tracking (DWT) team before you start testing. See the [development roadmap](roadmap.md) for planned changes and [how to participate in Private Beta](participate-in-private-beta.md) for access guidance.

## Use the API specification and schema explorer

Use the specification to identify the endpoints and request and response structures for your integration. Use the schema explorer to inspect the relevant schemas and select **Try it** to check a payload against a schema. A successful schema check does not replace testing against the API in UAT.

For guidance on mapping your existing data and testing real business workflows, see the [integration guidance](software-provider-integration-guidance.md) and [Beta-2 journey scenarios](journey-scenarios-beta-2.md).

## Handle API errors

See [problem types](problems/index.md) for error response formats, validation errors and guidance on handling failures. Include the request ID when contacting the team about an API error.

## Receipt of waste (Phase 1)

The [Receipt of Waste schema explorer](schemas/receipt-of-waste.md) is available for reference. For guidance on integrating with the existing production service, use the [Digital Waste Tracking Developer Guide](https://defra.github.io/waste-tracking-service/production/).
