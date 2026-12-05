from rest_framework.permissions import BasePermission


class IsAuthenticatedJWT(BasePermission):
    # Verifica que la petición contenga un usuario autenticado válido mediante JWT
    message = "Authentication credentials were not provided or are invalid."

    def has_permission(self, request, view):
        return isinstance(request.user, dict) and "id" in request.user


class IsDoctorRole(BasePermission):
    # Restringe el acceso exclusivamente a usuarios con rol 'medico' (retorna 403)
    message = "Only users with the doctor role are allowed to perform this action."

    def has_permission(self, request, view):
        return isinstance(request.user, dict) and request.user.get("role") == "medico"