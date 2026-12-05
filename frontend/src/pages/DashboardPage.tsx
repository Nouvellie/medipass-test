import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { apiClient, ApiHttpError } from "../services/api";
import type { MedicalLicense } from "../types/license";

// Vista 2: Panel principal con listado filtrado por rol
export function DashboardPage() {
  const { user } = useAuth();
  const [licenses, setLicenses] = useState<MedicalLicense[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadLicenses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await apiClient.getLicenses();
        if (isMounted) {
          setLicenses(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof ApiHttpError
              ? err.message
              : "No se pudieron cargar las licencias médicas."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadLicenses();
    return () => {
      isMounted = false;
    };
  }, []);

  const isAdmin = user?.role === "admin";
  const isDoctor = user?.role === "medico";

  const formatEmissionDate = (isoDate: string) => {
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleString("es-CL", {
      dateStyle: "short",
      timeStyle: "short",
    });
  };

  return (
    <>
      <Navbar />
      <main className="container">
        <div className="page-header">
          <div>
            <h1>Licencias Médicas Emitidas</h1>
            <p className="subtitle">
              {isAdmin
                ? "Visualizando todas las licencias emitidas en la institución."
                : "Visualizando únicamente tus licencias médicas emitidas."}
            </p>
          </div>

          {/* Botón visible solo para usuarios con rol médico */}
          {isDoctor && (
            <Link to="/licenses/new" className="btn btn-primary">
              + Nueva licencia médica electrónica
            </Link>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {isLoading ? (
          <div className="card state-box">Cargando licencias médicas...</div>
        ) : licenses.length === 0 && !error ? (
          <div className="card state-box">
            <p>No existen licencias médicas registradas.</p>
            {isDoctor && (
              <Link to="/licenses/new" className="btn btn-primary">
                Emitir primera licencia
              </Link>
            )}
          </div>
        ) : (
          <div className="card table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Folio</th>
                  <th>Paciente</th>
                  <th>RUT</th>
                  <th>Tipo de licencia</th>
                  <th>Días de reposo</th>
                  <th>Fecha de emisión</th>
                  {isAdmin && <th>Médico emisor</th>}
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {licenses.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.folio}</strong>
                    </td>
                    <td>
                      {item.paciente.nombres} {item.paciente.apellidos}
                    </td>
                    <td>{item.paciente.rut}</td>
                    <td>{item.licencia.tipo}</td>
                    <td>{item.licencia.diasReposo} días</td>
                    <td>{formatEmissionDate(item.fechaEmision)}</td>
                    {isAdmin && <td>{item.medicoNombre || `ID #${item.medicoId}`}</td>}
                    <td>
                      <Link to={`/licenses/${item.id}`} className="link-action">
                        Ver detalle
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}