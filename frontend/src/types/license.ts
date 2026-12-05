// Roles soportados por la aplicación
export type UserRole = "admin" | "medico";

// Información del usuario autenticado almacenada en sesión
export interface AuthUser {
  id: number;
  email: string;
  role: UserRole;
  nombre: string;
  rut?: string;
}

// Respuesta del endpoint POST /api/login
export interface LoginResponse {
  token: string;
  user: AuthUser;
}

// Datos del paciente según el modelo JSON del backend
export interface PatientData {
  rut: string;
  nombres: string;
  apellidos: string;
  fechaNacimiento: string;
  email: string;
}

// Datos clínicos y de reposo de la licencia médica
export interface LicenseDetails {
  tipo: string;
  fechaInicioReposo: string;
  diasReposo: number;
  diagnostico: string;
  reposo: string;
}

// Registro completo de licencia médica retornado por la API
export interface MedicalLicense {
  id: string;
  folio: string;
  fechaEmision: string;
  medicoId: number;
  medicoNombre?: string;
  paciente: PatientData;
  licencia: LicenseDetails;
}

// Payload enviado en POST /api/licencias
export interface CreateLicensePayload {
  paciente: PatientData;
  licencia: LicenseDetails;
}

// Estructura estándar de errores JSON del servidor
export interface ApiErrorPayload {
  error: string;
  detalle?: Record<string, string>;
}

// Listas fijas sincronizadas con las reglas del backend
export const LICENSE_TYPES = [
  "Enfermedad o accidente común",
  "Accidente del trabajo o del trayecto",
  "Patología del embarazo",
  "Enfermedad profesional",
] as const;

export const REST_TYPES = ["Total", "Parcial"] as const;