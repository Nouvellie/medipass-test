from datetime import datetime, timezone
import uuid
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .auth import create_access_token
from .mock_data import USERS_BY_EMAIL, USERS_BY_ID
from .permissions import IsAuthenticatedJWT, IsDoctorRole
from .storage import append_license, read_licenses
from .validators import validate_license_payload


def serialize_license(license_record: dict) -> dict:
    # Enriquece el objeto de licencia con el nombre del médico emisor para facilitar la vista admin
    doctor = USERS_BY_ID.get(license_record["medicoId"], {})
    return {
        **license_record,
        "medicoNombre": doctor.get("nombre", "Unknown doctor"),
    }


class LoginView(APIView):
    # Endpoint público para autenticar usuarios mock y entregar su JWT
    permission_classes = [AllowAny]

    def post(self, request):
        email = str(request.data.get("email", "")).strip().lower()
        password = str(request.data.get("password", ""))

        user = USERS_BY_EMAIL.get(email)
        if not user or user["password"] != password:
            return Response(
                {"error": "Invalid credentials.", "detalle": {}},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        token = create_access_token(user)
        user_info = {
            "id": user["id"],
            "email": user["email"],
            "role": user["role"],
            "nombre": user["nombre"],
        }
        if user["role"] == "medico":
            user_info["rut"] = user["rut"]

        return Response({"token": token, "user": user_info}, status=status.HTTP_200_OK)


class LicenseListCreateView(APIView):
    # Gestiona GET /api/licencias (admin y médico) y POST /api/licencias (solo médico)
    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticatedJWT(), IsDoctorRole()]
        return [IsAuthenticatedJWT()]

    def get(self, request):
        licenses = read_licenses()
        if request.user["role"] == "medico":
            licenses = [item for item in licenses if item["medicoId"] == request.user["id"]]

        # Ordena cronológicamente desde la emisión más reciente
        licenses.sort(key=lambda item: item["fechaEmision"], reverse=True)
        return Response([serialize_license(item) for item in licenses], status=status.HTTP_200_OK)

    def post(self, request):
        clean_data, errors = validate_license_payload(request.data)
        if errors:
            return Response(
                {"error": "Validation failed for submitted fields.", "detalle": errors},
                status=status.HTTP_422_UNPROCESSABLE_ENTITY,
            )

        now = datetime.now(timezone.utc)
        current_year = now.year

        # Construye la licencia asignando id, folio, fechaEmision y medicoId desde el servidor
        def build_record(existing_licenses: list[dict]) -> dict:
            next_sequence = len(existing_licenses) + 1
            return {
                "id": str(uuid.uuid4()),
                "folio": f"LME-{current_year}-{next_sequence:06d}",
                "fechaEmision": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
                "medicoId": request.user["id"],
                "paciente": clean_data["paciente"],
                "licencia": clean_data["licencia"],
            }

        created_license = append_license(build_record)
        return Response(serialize_license(created_license), status=status.HTTP_201_CREATED)


class LicenseDetailView(APIView):
    # Consulta el detalle de una licencia individual; no existen métodos PUT, PATCH ni DELETE
    permission_classes = [IsAuthenticatedJWT]

    def get(self, request, license_id: str):
        licenses = read_licenses()
        license_record = next((item for item in licenses if item["id"] == license_id), None)

        if not license_record:
            return Response(
                {"error": "Medical license not found.", "detalle": {}},
                status=status.HTTP_404_NOT_FOUND,
            )

        if request.user["role"] == "medico" and license_record["medicoId"] != request.user["id"]:
            return Response(
                {"error": "You do not have permission to view this medical license.", "detalle": {}},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response(serialize_license(license_record), status=status.HTTP_200_OK)