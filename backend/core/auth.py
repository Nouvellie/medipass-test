from datetime import datetime, timedelta, timezone
import jwt
from django.conf import settings
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed


def create_access_token(user: dict) -> str:
    # Genera un token JWT firmado con sub, role, exp y datos adicionales si es médico
    now = datetime.now(timezone.utc)
    payload = {
        "sub": str(user["id"]),
        "role": user["role"],
        "iat": now,
        "exp": now + timedelta(minutes=settings.JWT_EXP_MINUTES),
    }
    if user["role"] == "medico":
        payload["rut"] = user["rut"]
        payload["nombre"] = user["nombre"]

    return jwt.encode(payload, settings.JWT_SECRET, algorithm="HS256")


class JWTAuthentication(BaseAuthentication):
    # Clase de autenticación de DRF que valida la cabecera Authorization: Bearer <token>
    def authenticate(self, request):
        auth_header = request.headers.get("Authorization", "")
        if not auth_header:
            return None

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != "bearer":
            raise AuthenticationFailed("Invalid token format. Expected Bearer <token>.")

        token = parts[1]
        try:
            payload = jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Token has expired.")
        except jwt.InvalidTokenError:
            raise AuthenticationFailed("Invalid token.")

        # Construye el contexto de usuario autenticado disponible en request.user
        user_context = {
            "id": int(payload["sub"]),
            "role": payload.get("role"),
            "rut": payload.get("rut"),
            "nombre": payload.get("nombre"),
        }
        return (user_context, payload)

    def authenticate_header(self, request):
        # Fuerza a DRF a responder con código HTTP 401 en lugar de 403 cuando falta el token
        return 'Bearer realm="api"'