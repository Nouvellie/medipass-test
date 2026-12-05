import type {
  ApiErrorPayload,
  CreateLicensePayload,
  LoginResponse,
  MedicalLicense,
} from "../types/license";

// URL base del backend Django REST Framework
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Error HTTP personalizado que transporta código de estado y errores por campo (422)
export class ApiHttpError extends Error {
  status: number;
  details: Record<string, string>;

  constructor(status: number, message: string, details: Record<string, string> = {}) {
    super(message);
    this.name = "ApiHttpError";
    this.status = status;
    this.details = details;
  }
}

// Callback registrado por AuthContext para cerrar sesión automáticamente ante un 401
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

// Cliente HTTP genérico con inyección automática de JWT y manejo de errores
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  requiresAuth = true
): Promise<T> {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  if (requiresAuth) {
    const token = localStorage.getItem("medipass_token");
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiHttpError(
      0,
      "No se pudo conectar con el servidor. Verifica que el backend esté en ejecución."
    );
  }

  // Ante token inválido o expirado en rutas protegidas, limpia sesión y redirige al login
  if (response.status === 401 && requiresAuth) {
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiHttpError(401, "Tu sesión ha expirado. Inicia sesión nuevamente.");
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json() : null;

  if (!response.ok) {
    const payload = (data || {}) as ApiErrorPayload;
    const message = payload.error || `Error del servidor (${response.status}).`;
    throw new ApiHttpError(response.status, message, payload.detalle || {});
  }

  return data as T;
}

// Métodos públicos y protegidos de la API REST
export const apiClient = {
  login(email: string, password: string): Promise<LoginResponse> {
    return request<LoginResponse>(
      "/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false
    );
  },

  getLicenses(): Promise<MedicalLicense[]> {
    return request<MedicalLicense[]>("/licencias", { method: "GET" });
  },

  getLicenseById(id: string): Promise<MedicalLicense> {
    return request<MedicalLicense>(`/licencias/${id}`, { method: "GET" });
  },

  createLicense(payload: CreateLicensePayload): Promise<MedicalLicense> {
    return request<MedicalLicense>("/licencias", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};