# Usuarios predefinidos en memoria según las especificaciones del desafío
MOCK_USERS = [
    {
        "id": 1,
        "email": "admin@clinica.cl",
        "password": "admin123",
        "role": "admin",
        "nombre": "Administrador",
    },
    {
        "id": 2,
        "email": "dra.soto@clinica.cl",
        "password": "medico123",
        "role": "medico",
        "nombre": "Dra. Carolina Soto",
        "rut": "16.234.567-2",
    },
    {
        "id": 3,
        "email": "dr.rojas@clinica.cl",
        "password": "medico123",
        "role": "medico",
        "nombre": "Dr. Andrés Rojas",
        "rut": "14.987.654-5",
    },
]

# Índices rápidos por ID y correo electrónico
USERS_BY_ID = {user["id"]: user for user in MOCK_USERS}
USERS_BY_EMAIL = {user["email"]: user for user in MOCK_USERS}

# Listas fijas permitidas para los campos de la licencia médica
LICENSE_TYPES = [
    "Enfermedad o accidente común",
    "Accidente del trabajo o del trayecto",
    "Patología del embarazo",
    "Enfermedad profesional",
]

REST_TYPES = [
    "Total",
    "Parcial",
]