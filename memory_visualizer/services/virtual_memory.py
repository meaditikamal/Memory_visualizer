from collections import deque

from ..utils.validation import parse_reference_string, require_positive_int


def simulate_virtual_memory(payload):
    frame_count = require_positive_int(payload.get("frames"), "Number of memory frames", maximum=12)
    references = parse_reference_string(payload.get("referenceString"))
    disk_pages = sorted(set(references))
    frames = []
    fifo_queue = deque()
    hits = 0
    faults = 0
    transfers = 0
    steps = []

    for index, page in enumerate(references):
        replaced = None
        disk_action = "none"
        event = "hit" if page in frames else "fault"

        if event == "hit":
            hits += 1
        else:
            faults += 1
            transfers += 1
            disk_action = "load"
            if len(frames) < frame_count:
                frames.append(page)
                fifo_queue.append(page)
            else:
                replaced = fifo_queue.popleft()
                replace_index = frames.index(replaced)
                frames[replace_index] = page
                fifo_queue.append(page)
                disk_action = "swap"

        memory_pages = set(frames)
        disk_snapshot = [disk_page for disk_page in disk_pages if disk_page not in memory_pages]
        steps.append(
            {
                "step": index + 1,
                "page": page,
                "event": event,
                "frames": frames + [None] * (frame_count - len(frames)),
                "disk": disk_snapshot,
                "replaced": replaced,
                "diskAction": disk_action,
                "faults": faults,
                "hits": hits,
                "transfers": transfers,
                "hitRatio": round(hits / (index + 1), 4),
            }
        )

    return {
        "algorithm": "FIFO",
        "frames": frame_count,
        "references": references,
        "diskPages": disk_pages,
        "steps": steps,
        "summary": {
            "totalReferences": len(references),
            "hits": hits,
            "faults": faults,
            "transfers": transfers,
            "hitRatio": round(hits / len(references), 4),
            "faultRatio": round(faults / len(references), 4),
            "memoryUsage": round((len(frames) / frame_count) * 100, 2),
        },
    }
