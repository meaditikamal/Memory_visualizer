from ..utils.validation import parse_reference_string, require_positive_int
from .paging import run_page_replacement


def compare_algorithms(payload):
    frame_count = require_positive_int(payload.get("frames"), "Number of frames", maximum=12)
    references = parse_reference_string(payload.get("referenceString"))
    fifo = run_page_replacement(frame_count, references, "FIFO")
    lru = run_page_replacement(frame_count, references, "LRU")

    return {
        "frames": frame_count,
        "references": references,
        "algorithms": {
            "FIFO": fifo,
            "LRU": lru,
        },
        "winner": _winner(fifo["summary"]["faults"], lru["summary"]["faults"]),
    }


def _winner(fifo_faults, lru_faults):
    if fifo_faults < lru_faults:
        return "FIFO"
    if lru_faults < fifo_faults:
        return "LRU"
    return "Tie"
