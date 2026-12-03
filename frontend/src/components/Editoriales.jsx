import { useEffect, useState } from 'react';
import { editorialesApi } from '../services/api';

// Valores iniciales del formulario (los 5 atributos de Editorial)
const FORMULARIO_VACIO = {
  nombre: '',
  paisOrigen: '',
  anioFundacion: '',
  sitioWeb: '',
  activa: true,
};

function Editoriales() {
  const [editoriales, setEditoriales] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [idEditando, setIdEditando] = useState(null); // null = creando
  const [error, setError] = useState('');

  const cargarEditoriales = async () => {
    try {
      setEditoriales(await editorialesApi.listar());
    } catch (e) {
      setError(e.message);
    }
  };

  // Al montar el componente se cargan las editoriales desde la API
  useEffect(() => {
    cargarEditoriales();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario({ ...formulario, [name]: type === 'checkbox' ? checked : value });
  };

  const limpiarFormulario = () => {
    setFormulario(FORMULARIO_VACIO);
    setIdEditando(null);
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');
    const datos = { ...formulario, anioFundacion: Number(formulario.anioFundacion) };
    try {
      if (idEditando) {
        await editorialesApi.actualizar(idEditando, datos);
      } else {
        await editorialesApi.crear(datos);
      }
      limpiarFormulario();
      cargarEditoriales();
    } catch (e) {
      setError(e.message);
    }
  };

  const editar = (editorial) => {
    setIdEditando(editorial.id);
    setFormulario({
      nombre: editorial.nombre ?? '',
      paisOrigen: editorial.paisOrigen ?? '',
      anioFundacion: editorial.anioFundacion ?? '',
      sitioWeb: editorial.sitioWeb ?? '',
      activa: editorial.activa ?? false,
    });
  };

  const eliminar = async (editorial) => {
    if (!window.confirm(`¿Eliminar la editorial "${editorial.nombre}"?`)) return;
    setError('');
    try {
      await editorialesApi.eliminar(editorial.id);
      if (idEditando === editorial.id) limpiarFormulario();
      cargarEditoriales();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section>
      <h2>Editoriales</h2>

      <form className="formulario" onSubmit={manejarEnvio}>
        <h3>{idEditando ? 'Editar editorial' : 'Nueva editorial'}</h3>

        <label>
          Nombre
          <input name="nombre" value={formulario.nombre} onChange={manejarCambio} required />
        </label>
        <label>
          País de origen
          <input name="paisOrigen" value={formulario.paisOrigen} onChange={manejarCambio} required />
        </label>
        <label>
          Año de fundación
          <input
            name="anioFundacion"
            type="number"
            value={formulario.anioFundacion}
            onChange={manejarCambio}
            required
          />
        </label>
        <label>
          Sitio web
          <input name="sitioWeb" type="url" value={formulario.sitioWeb} onChange={manejarCambio} required />
        </label>
        <label className="checkbox">
          <input name="activa" type="checkbox" checked={formulario.activa} onChange={manejarCambio} />
          Activa
        </label>

        <div className="acciones">
          <button type="submit">{idEditando ? 'Guardar cambios' : 'Crear'}</button>
          {idEditando && (
            <button type="button" className="secundario" onClick={limpiarFormulario}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {error && <p className="error">{error}</p>}

      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>País</th>
            <th>Fundación</th>
            <th>Sitio web</th>
            <th>Activa</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {editoriales.length === 0 ? (
            <tr>
              <td colSpan="6">No hay editoriales registradas.</td>
            </tr>
          ) : (
            editoriales.map((editorial) => (
              <tr key={editorial.id}>
                <td>{editorial.nombre}</td>
                <td>{editorial.paisOrigen}</td>
                <td>{editorial.anioFundacion}</td>
                <td>
                  <a href={editorial.sitioWeb} target="_blank" rel="noreferrer">
                    {editorial.sitioWeb}
                  </a>
                </td>
                <td>{editorial.activa ? 'Sí' : 'No'}</td>
                <td className="acciones">
                  <button onClick={() => editar(editorial)}>Editar</button>
                  <button className="peligro" onClick={() => eliminar(editorial)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </section>
  );
}

export default Editoriales;
