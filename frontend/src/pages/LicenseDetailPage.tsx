import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { apiClient, ApiHttpError } from "../services/api";
import type { MedicalLicense } from "../types/license";

// Vista 4: Detalle de solo lectura de una licencia médica emitida
export function LicenseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [license, setLicense] = useState<MedicalLicense | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let isMounted = true;

    const loadDetail = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiClient.getLicenseById(id);
        if (isMounted) {
          setLicense(data);
        }
      } catch (err) {
        if (isMounted) {
          if (err instanceof ApiHttpError) {
            setError(
              err.status === 403
                ? "No tienes permiso para acceder a esta licencia médica (403)."
                : err.message
            );
          } else {
            setError("No se pudo cargar el detalle de la licencia.");
          }
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="container">
        <div className="page-header">
          <div>
            <h1>Detalle de Licencia Médica</h1>
            <p className="subtitle">Registro inmutable de solo lectura.</p>
          </div>
          <Link to="/licenses" className="btn btn-secondary">
            Volver al listado
          </Link>
        </div>

        {isLoading && <div className="card state-box">Cargando detalle de la licencia...</div>}

        {error && <div className="alert alert-error">{error}</div>}

        {!isLoading && !error && license && (
          <div className="card detail-card">
            <div className="detail-banner">
              <div>
                <span className="detail-label">Folio electrónico</span>
                <h2>{license.folio}</h2>
              </div>
              <span className="immutable-badge">Emitida • Solo lectura</span>
            </div>

            <section className="detail-section">
              <h3>Información de Emisión</h3>
              <dl className="detail-grid">
                <div>
                  <dt>ID Interno</dt>
                  <dd>{license.id}</dd>
                </div>
                <div>
                  <dt>Fecha de emisión</dt>
                  <dd>{new Date(license.fechaEmision).toLocaleString("es-CL")}</dd>
                </div>
                <div>
                  <dt>Médico emisor</dt>
                  <dd>{license.medicoNombre || `Médico ID #${license.medicoId}`}</dd>
                </div>
              </dl>
            </section>

            <section className="detail-section">
              <h3>Datos del Paciente</h3>
              <dl className="detail-grid">
                <div>
                  <dt>Nombre completo</dt>
                  <dd>
                    {license.paciente.nombres} {license.paciente.apellidos}
                  </dd>
                </div>
                <div>
                  <dt>RUT</dt>
                  <dd>{license.paciente.rut}</dd>
                </div>
                <div>
                  <dt>Fecha de nacimiento</dt>
                  <dd>{license.paciente.fechaNacimiento}</dd>
                </div>
                <div>
                  <dt>Correo electrónico</dt>
                  <dd>{license.paciente.email}</dd>
                </div>
              </dl>
            </section>

            <section className="detail-section">
              <h3>Antecedentes Clínicos y Reposo</h3>
              <dl className="detail-grid">
                <div>
                  <dt>Tipo de licencia</dt>
                  <dd>{license.licencia.tipo}</dd>
                </div>
                <div>
                  <dt>Tipo de reposo</dt>
                  <dd>{license.licencia.reposo}</dd>
                </div>
                <div>
                  <dt>Fecha inicio reposo</dt>
                  <dd>{license.licencia.fechaInicioReposo}</dd>
                </div>
                <div>
                  <dt>Duración</dt>
                  <dd>{license.licencia.diasReposo} días</dd>
                </div>
                <div className="detail-full">
                  <dt>Diagnóstico</dt>
                  <dd>{license.licencia.diagnostico}</dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </main>
    </>
  );
}