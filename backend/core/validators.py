from datetime import date, timedelta
import re
from .mock_data import LICENSE_TYPES, REST_TYPES

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def validate_and_format_rut(raw_rut: str) -> str | None:
    # Valida el dígito verificador del RUT chileno mediante algoritmo módulo 11 y lo formatea
    if not isinstance(raw_rut, str):
        return None

    cleaned = raw_rut.replace(".", "").replace("-", "").strip().upper()
    if len(cleaned) < 2:
        return None

    body, check_digit = cleaned[:-1], cleaned[-1]
    if not body.isdigit() or not (check_digit.isdigit() or check_digit == "K"):
        return None

    total = 0
    multiplier = 2
    for digit in reversed(body):
        total += int(digit) * multiplier
        multiplier = 2 if multiplier == 7 else multiplier + 1

    remainder = 11 - (total % 11)
    expected_digit = "0" if remainder == 11 else ("K" if remainder == 10 else str(remainder))

    if check_digit != expected_digit:
        return None

    formatted_body = f"{int(body):,}".replace(",", ".")
    return f"{formatted_body}-{check_digit}"


def validate_license_payload(data: dict) -> tuple[dict | None, dict]:
    # Valida el payload de creación de licencia y retorna (datos_limpios, errores_por_campo)
    errors = {}
    if not isinstance(data, dict):
        return None, {"body": "Request body must be a valid JSON object."}

    patient = data.get("paciente")
    license_info = data.get("licencia")

    if not isinstance(patient, dict):
        errors["paciente"] = "Patient information is required."
        patient = {}
    if not isinstance(license_info, dict):
        errors["licencia"] = "License information is required."
        license_info = {}

    # Validación de datos del paciente
    formatted_rut = validate_and_format_rut(patient.get("rut", ""))
    if not formatted_rut:
        errors["paciente.rut"] = "Invalid Chilean RUT (modulo 11 check failed)."

    first_names = str(patient.get("nombres", "")).strip()
    if not first_names:
        errors["paciente.nombres"] = "First names are required."

    last_names = str(patient.get("apellidos", "")).strip()
    if not last_names:
        errors["paciente.apellidos"] = "Last names are required."

    birth_date_raw = str(patient.get("fechaNacimiento", "")).strip()
    try:
        birth_date = date.fromisoformat(birth_date_raw)
        if birth_date > date.today():
            errors["paciente.fechaNacimiento"] = "Birth date cannot be in the future."
    except ValueError:
        errors["paciente.fechaNacimiento"] = "Invalid date format. Expected YYYY-MM-DD."

    email = str(patient.get("email", "")).strip()
    if not EMAIL_REGEX.match(email):
        errors["paciente.email"] = "Invalid email address."

    # Validación de datos de la licencia médica
    license_type = str(license_info.get("tipo", "")).strip()
    if license_type not in LICENSE_TYPES:
        errors["licencia.tipo"] = f"Invalid license type. Allowed values: {', '.join(LICENSE_TYPES)}."

    rest_start_raw = str(license_info.get("fechaInicioReposo", "")).strip()
    try:
        rest_start_date = date.fromisoformat(rest_start_raw)
        min_allowed_date = date.today() - timedelta(days=7)
        if rest_start_date < min_allowed_date:
            errors["licencia.fechaInicioReposo"] = "Rest start date cannot be earlier than 7 days ago."
    except ValueError:
        errors["licencia.fechaInicioReposo"] = "Invalid date format. Expected YYYY-MM-DD."

    rest_days = license_info.get("diasReposo")
    if isinstance(rest_days, bool) or not isinstance(rest_days, int) or not (1 <= rest_days <= 30):
        errors["licencia.diasReposo"] = "Rest days must be an integer between 1 and 30."

    diagnosis = str(license_info.get("diagnostico", "")).strip()
    if not diagnosis:
        errors["licencia.diagnostico"] = "Diagnosis is required."

    rest_type = str(license_info.get("reposo", "")).strip()
    if rest_type not in REST_TYPES:
        errors["licencia.reposo"] = f"Invalid rest type. Allowed values: {', '.join(REST_TYPES)}."

    if errors:
        return None, errors

    clean_payload = {
        "paciente": {
            "rut": formatted_rut,
            "nombres": first_names,
            "apellidos": last_names,
            "fechaNacimiento": birth_date_raw,
            "email": email,
        },
        "licencia": {
            "tipo": license_type,
            "fechaInicioReposo": rest_start_raw,
            "diasReposo": rest_days,
            "diagnostico": diagnosis,
            "reposo": rest_type,
        },
    }
    return clean_payload, {}