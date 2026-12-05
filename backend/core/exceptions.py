from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    # Estandariza todas las respuestas de error al formato { "error": ..., "detalle": ... }
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and "error" in data:
        return response

    message = data.get("detail", "Request error.") if isinstance(data, dict) else "Request error."
    response.data = {
        "error": str(message),
        "detalle": data if isinstance(data, dict) and "detail" not in data else {},
    }
    return response