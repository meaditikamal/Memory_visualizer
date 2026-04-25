import re


class ValidationError(ValueError):
    pass


def require_positive_int(value, field_name, minimum=1, maximum=None):
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise ValidationError(f"{field_name} must be a whole number.")

    if number < minimum:
        raise ValidationError(f"{field_name} must be at least {minimum}.")
    if maximum is not None and number > maximum:
        raise ValidationError(f"{field_name} must be no more than {maximum}.")
    return number


def require_non_negative_int(value, field_name):
    try:
        number = int(value)
    except (TypeError, ValueError):
        raise ValidationError(f"{field_name} must be a whole number.")
    if number < 0:
        raise ValidationError(f"{field_name} cannot be negative.")
    return number


def parse_reference_string(value):
    if isinstance(value, list):
        references = value
    elif isinstance(value, str):
        references = [item for item in re.split(r"[\s,]+", value.strip()) if item]
    else:
        raise ValidationError("Reference string is required.")

    if not references:
        raise ValidationError("Reference string must include at least one page.")

    parsed = []
    for item in references:
        try:
            page = int(item)
        except (TypeError, ValueError):
            raise ValidationError("Reference string can only contain whole-number page IDs.")
        if page < 0:
            raise ValidationError("Page IDs cannot be negative.")
        parsed.append(page)
    return parsed


def normalize_algorithm(value, allowed=("FIFO", "LRU")):
    algorithm = str(value or "FIFO").upper()
    if algorithm not in allowed:
        raise ValidationError(f"Algorithm must be one of: {', '.join(allowed)}.")
    return algorithm
