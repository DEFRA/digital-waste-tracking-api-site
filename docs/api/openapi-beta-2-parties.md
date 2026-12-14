---
title: Digital Waste Tracking API – Beta-2 (parties) specification
description: Beta-2 with every party of the create movement request in one parties list, for comparing the two shapes.
---

# OpenAPI specification — beta-2 (parties)

Beta-2, except that `POST /movements` carries its producer, carriers, receivers and brokers or dealers in one `parties` list. Each party's `role` says which it is. It accepts the same movements as [beta-2](openapi-beta-2.md). This shape is for comparison; the API doesn't serve it.

<swagger-ui src="openapi-beta-2-parties.yaml"/>
