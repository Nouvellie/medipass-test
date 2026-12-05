# Medipass – MVP Emisión de Licencias Médicas Electrónicas (LME)

Aplicación full-stack para la emisión y consulta de Licencias Médicas Electrónicas con autenticación JWT y control de acceso basado en roles (`admin` y `medico`).

## Estructura del Proyecto

```text
medipass/
├── backend/            # API REST en Django + Django REST Framework (sin BD relacional)
│   ├── config/         # Configuración principal y enrutamiento
│   ├── core/           # Autenticación JWT, permisos, validadores, storage JSON y vistas
│   └── data/           # Persistencia en archivo licencias.json
├── frontend/           # SPA en React + TypeScript + Vite
├── docker-compose.yml  # Orquestación opcional en contenedores CPU
├── ai_interactions.md  # Registro de apoyo con herramientas de IA
└── README.md
```

Para usar la app (localhost / localhost:80)

```sh
docker compose up --build
```

Para limpiar

```sh
docker ps -aq | xargs -r docker rm -f && docker system prune -a --volumes -f && docker builder prune -a -f
```