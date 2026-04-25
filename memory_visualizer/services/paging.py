from collections import deque

from ..utils.validation import (
    ValidationError,
    normalize_algorithm,
    parse_reference_string,
    require_positive_int,
)


def simulate_paging(payload):
    frame_count = require_positive_int(payload.get("frames"), "Number of frames", maximum=12)
    references = parse_reference_string(payload.get("referenceString"))
    algorithm = normalize_algorithm(payload.get("algorithm"))
    return run_page_replacement(frame_count, references, algorithm)


def run_page_replacement(frame_count, references, algorithm):
    frames = []
    fifo_queue = deque()
    last_used = {}
    steps = []
    hits = 0
    faults = 0

    for index, page in enumerate(references):
        replaced = None
        event = "hit" if page in frames else "fault"

        if event == "hit":
            hits += 1
        else:
            faults += 1
            if len(frames) < frame_count:
                frames.append(page)
                fifo_queue.append(page)
            elif algorithm == "FIFO":
                replaced = fifo_queue.popleft()
                replace_index = frames.index(replaced)
                frames[replace_index] = page
                fifo_queue.append(page)
            elif algorithm == "LRU":
                replaced = min(frames, key=lambda current: last_used.get(current, -1))
                replace_index = frames.index(replaced)
                frames[replace_index] = page
            else:
                raise ValidationError("Unsupported page replacement algorithm.")

        last_used[page] = index
        padded_frames = frames + [None] * (frame_count - len(frames))
        steps.append(
            {
                "step": index + 1,
                "page": page,
                "frames": padded_frames,
                "event": event,
                "replaced": replaced,
                "faults": faults,
                "hits": hits,
                "hitRatio": round(hits / (index + 1), 4),
                "faultRatio": round(faults / (index + 1), 4),
            }
        )

    return {
        "algorithm": algorithm,
        "frames": frame_count,
        "references": references,
        "steps": steps,
        "summary": {
            "totalReferences": len(references),
            "hits": hits,
            "faults": faults,
            "hitRatio": round(hits / len(references), 4),
            "faultRatio": round(faults / len(references), 4),
            "memoryUsage": round((len([frame for frame in frames if frame is not None]) / frame_count) * 100, 2),
        },
    }
