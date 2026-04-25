from ..utils.validation import ValidationError, require_non_negative_int, require_positive_int


DEFAULT_COLORS = ["#3b82f6", "#10b981", "#f97316", "#8b5cf6", "#ef4444", "#14b8a6"]


def simulate_segmentation(payload):
    raw_segments = payload.get("segments")
    if not isinstance(raw_segments, list) or not raw_segments:
        raise ValidationError("At least one segment is required.")

    segments = []
    for index, raw in enumerate(raw_segments):
        name = str(raw.get("name", "")).strip()
        if not name:
            raise ValidationError(f"Segment {index + 1} needs a name.")

        base = require_non_negative_int(raw.get("base"), f"{name} base address")
        limit = require_positive_int(raw.get("limit"), f"{name} limit/size")
        color = str(raw.get("color") or DEFAULT_COLORS[index % len(DEFAULT_COLORS)])

        segments.append(
            {
                "name": name,
                "base": base,
                "limit": limit,
                "end": base + limit - 1,
                "color": color,
            }
        )

    sorted_segments = sorted(segments, key=lambda segment: segment["base"])
    _validate_overlaps(sorted_segments)

    total_size = sum(segment["limit"] for segment in sorted_segments)
    address_span = sorted_segments[-1]["end"] - sorted_segments[0]["base"] + 1
    return {
        "segments": sorted_segments,
        "summary": {
            "segmentCount": len(sorted_segments),
            "totalAllocated": total_size,
            "addressStart": sorted_segments[0]["base"],
            "addressEnd": sorted_segments[-1]["end"],
            "addressSpan": address_span,
            "usagePercent": round((total_size / address_span) * 100, 2),
        },
    }


def translate_address(payload, segmentation_state):
    segments = payload.get("segments")
    if not segments and segmentation_state:
        segments = segmentation_state.get("segments")
    if not isinstance(segments, list) or not segments:
        raise ValidationError("Create a valid segmentation layout before translating addresses.")

    segment_name = str(payload.get("segment", "")).strip()
    offset = require_non_negative_int(payload.get("offset"), "Offset")
    segment = next((item for item in segments if item["name"] == segment_name), None)
    if not segment:
        raise ValidationError("Selected segment was not found.")

    valid = offset < int(segment["limit"])
    physical = int(segment["base"]) + offset if valid else None
    return {
        "segment": segment_name,
        "offset": offset,
        "valid": valid,
        "physicalAddress": physical,
        "message": (
            f"Logical address ({segment_name}, {offset}) maps to physical address {physical}."
            if valid
            else f"Offset {offset} is outside the {segment_name} segment limit of {segment['limit']}."
        ),
    }


def _validate_overlaps(segments):
    for previous, current in zip(segments, segments[1:]):
        if current["base"] <= previous["end"]:
            raise ValidationError(
                f"Segments {previous['name']} and {current['name']} overlap in physical memory."
            )
