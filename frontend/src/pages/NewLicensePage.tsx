import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { apiClient, ApiHttpError } from "../services/api";
import { LICENSE_TYPES, REST_TYPES } from "../types/license";
import { formatRut, getLocalTodayIso, isValidRut } from "../utils/rut";

// Vista 3: Formulario de emisión de nueva licencia médica (solo médicos)
export function NewLicensePage() {
  const navigate = useNavigate();
  const todayIso = getLocalTodayIso();

  const [rut, setRut] = useState("");
  const [nombres, setNombres] = useState("");
  const [apellidos, setApellidos] = useState("");
  const [fechaNacimiento, setFechaNacimiento] = useState("");
  const [email, setEmail] = useState("");

  const [tipo, setTipo] = useState<string>(LICENSE_TYPES[0]);
  const [fechaInicioReposo, setFechaInicioReposo] = useState(todayIso);
  const [diasReposo, setDiasReposo] = useState<string>("3");
  const [diagnostico, setDiagnostico] = useState("");
  const [reposo, setReposo] = useState<string>(REST_TYPES[0]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validación en cliente antes de enviar al servidor
  const validateClientSide = (): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!rut.trim() || !isValidRut(rut)) {
      errors["paciente.rut"] = "Ingresa un RUT chileno válido (módulo 11).";
    }
    if (!nombres.trim()) {
      errors["paciente.nombres"] = "Los nombres son obligatorios.";
    }
    if (!apellidos.trim()) {
      errors["paciente.apellidos"] = "Los apellidos son obligatorios.";
    }
    if (!fechaNacimiento) {
      errors["paciente.fechaNacimiento"] = "La fecha de nacimiento es obligatoria.";
    } else if (fechaNacimiento > todayIso) {
      errors["paciente.fechaNacimiento"] = "La fecha de nacimiento no puede ser futura.";
    }
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      errors["paciente.email"] = "Ingresa un correo electrónico válido.";
    }

    if (!fechaInicioReposo) {
      errors["licencia.fechaInicioReposo"] = "La fecha de inicio de reposo es obligatoria.";
    } else {
      const minDate = new Date();
      minDate.setDate(minDate.getDate() - 7);
      const minDateIso = minDate.toLocaleDateString("en-CA");
      if (fechaInicioReposo < minDateIso) {
        errors["licencia.fechaInicioReposo"] =
          "La fecha de inicio de reposo no puede ser anterior a 7 días atrás.";
      }
    }

    const parsedDays = Number(diasReposo);
    if (!Number.isInteger(parsedDays) || parsedDays < 1 || parsedDays > 30) {
      errors["licencia.diasReposo"] = "Los días de reposo deben ser un entero entre 1 y 30.";
    }

    if (!diagnostico.trim()) {
      errors["licencia.diagnostico"] = "El diagnóstico es obligatorio.";
    }

    return errors;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setGeneralError(null);

    const clientErrors = validateClientSide();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setGeneralError("Corrige los errores indicados antes de emitir la licencia.");
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const created = await apiClient.createLicense({
        paciente: {
          rut: formatRut(rut),
          nombres: nombres.trim(),
          apellidos: apellidos.trim(),
          fechaNacimiento,
          email: email.trim(),
        },
        licencia: {
          tipo,
          fechaInicioReposo,
          diasReposo: Number(diasReposo),
          diagnostico: diagnostico.trim(),
          reposo,
        },
      });
      navigate(`/licenses/${created.id}`);
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setGeneralError(err.message);
        // Mapea errores 422 detallados por campo retornados por Django
        if (err.details && Object.keys(err.details).length > 0) {
          setFieldErrors(err.details);
        }
      } else {
        setGeneralError("Ocurrió un error inesperado al emitir la licencia.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <div className="page-header">
          <div>
            <h1>Nueva Licencia Médica Electrónica</h1>
            <p className="subtitle">
              Completa los antecedentes del paciente y los detalles del reposo médico.
            </p>
          </div>
          <Link to="/licenses" className="btn btn-secondary">
            Volver al listado
          </Link>
        </div>

        {generalError && <div className="alert alert-error">{generalError}</div>}

        <form onSubmit={handleSubmit} className="card form-card" noValidate>
          <fieldset className="form-section">
            <legend>1. Datos del Paciente</legend>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="rut">RUT *</label>
                <input
                  id="rut"
                  type="text"
                  value={rut}
                  onChange={(e) => setRut(formatRut(e.target.value))}
                  placeholder="12.345.678-5"
                  maxLength={12}
                />
                {fieldErrors["paciente.rut"] && (
                  <span className="field-error">{fieldErrors["paciente.rut"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="fechaNacimiento">Fecha de nacimiento *</label>
                <input
                  id="fechaNacimiento"
                  type="date"
                  value={fechaNacimiento}
                  onChange={(e) => setFechaNacimiento(e.target.value)}
                  max={todayIso}
                />
                {fieldErrors["paciente.fechaNacimiento"] && (
                  <span className="field-error">{fieldErrors["paciente.fechaNacimiento"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="nombres">Nombres *</label>
                <input
                  id="nombres"
                  type="text"
                  value={nombres}
                  onChange={(e) => setNombres(e.target.value)}
                  placeholder="María José"
                />
                {fieldErrors["paciente.nombres"] && (
                  <span className="field-error">{fieldErrors["paciente.nombres"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="apellidos">Apellidos *</label>
                <input
                  id="apellidos"
                  type="text"
                  value={apellidos}
                  onChange={(e) => setApellidos(e.target.value)}
                  placeholder="Pérez Soto"
                />
                {fieldErrors["paciente.apellidos"] && (
                  <span className="field-error">{fieldErrors["paciente.apellidos"]}</span>
                )}
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="email">Correo electrónico del paciente *</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maria.perez@correo.cl"
                />
                {fieldErrors["paciente.email"] && (
                  <span className="field-error">{fieldErrors["paciente.email"]}</span>
                )}
              </div>
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>2. Datos de la Licencia</legend>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="tipo">Tipo de licencia *</label>
                <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
                  {LICENSE_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors["licencia.tipo"] && (
                  <span className="field-error">{fieldErrors["licencia.tipo"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="reposo">Tipo de reposo *</label>
                <select id="reposo" value={reposo} onChange={(e) => setReposo(e.target.value)}>
                  {REST_TYPES.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {fieldErrors["licencia.reposo"] && (
                  <span className="field-error">{fieldErrors["licencia.reposo"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="fechaInicioReposo">Fecha inicio de reposo *</label>
                <input
                  id="fechaInicioReposo"
                  type="date"
                  value={fechaInicioReposo}
                  onChange={(e) => setFechaInicioReposo(e.target.value)}
                />
                {fieldErrors["licencia.fechaInicioReposo"] && (
                  <span className="field-error">{fieldErrors["licencia.fechaInicioReposo"]}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="diasReposo">Días de reposo (1 a 30) *</label>
                <input
                  id="diasReposo"
                  type="number"
                  min={1}
                  max={30}
                  value={diasReposo}
                  onChange={(e) => setDiasReposo(e.target.value)}
                />
                {fieldErrors["licencia.diasReposo"] && (
                  <span className="field-error">{fieldErrors["licencia.diasReposo"]}</span>
                )}
              </div>

              <div className="form-group form-group-full">
                <label htmlFor="diagnostico">Diagnóstico médico *</label>
                <textarea
                  id="diagnostico"
                  rows={3}
                  value={diagnostico}
                  onChange={(e) => setDiagnostico(e.target.value)}
                  placeholder="Cuadro gripal agudo"
                />
                {fieldErrors["licencia.diagnostico"] && (
                  <span className="field-error">{fieldErrors["licencia.diagnostico"]}</span>
                )}
              </div>
            </div>
          </fieldset>

          <div className="form-actions">
            <Link to="/licenses" className="btn btn-secondary">
              Cancelar
            </Link>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? "Emitiendo..." : "Emitir licencia médica"}
            </button>
          </div>
        </form>
      </main>
    </>
  );
}