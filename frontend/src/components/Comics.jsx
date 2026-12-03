import { useEffect, useState } from 'react';
import { comicsApi, editorialesApi } from '../services/api';

// Valores iniciales del formulario (los 5 atributos de Comic + la editorial)
const FORMULARIO_VACIO = {
  titulo: '',
  numeroEdicion: '',
  fechaPublicacion: '',
  precio: '',
  esPrimeraEdicion: false,
  editorialId: '',
};

function Comics() {
  const [comics, setComics] = useState([]);
  const [editoriales, setEditoriales] = useState([]); // opciones del <select>
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [idEditando, setIdEditando] = useState(null); // null = creando
  const [error, setError] = useState('');

  const cargarComics = async () => {
    try {
      setComics(await comicsApi.listar());
    } catch (e) {
      setError(e.message);
    }
  };

  const cargarEditoriales = async () => {
    try {
      setEditoriales(await editorialesApi.listar());
    } catch (e) {
      setError(e.message);
    }
  };

  // Al montar el componente se cargan los cómics y las editoriales para el <select>
  useEffect(() => {
    cargarComics();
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
    // El back espera la editorial como objeto: { "editorial": { "id": "..." } }
    const datos = {
      titulo: formulario.titulo,
      numeroEdicion: Number(formulario.numeroEdicion),
      fechaPublicacion: formulario.fechaPublicacion,
      precio: Number(formulario.precio),
      esPrimeraEdicion: formulario.esPrimeraEdicion,
      editorial: { id: formulario.editorialId },
    };
    try {
      if (idEditando) {
        await comicsApi.actualizar(idEditando, datos);
      } else {
        await comicsApi.crear(datos);
      }
      limpiarFormulario();
      cargarComics();
    } catch (e) {
      setError(e.message);
    }
  };

  const editar = (comic) => {
    setIdEditando(comic.id);
    setFormulario({
      titulo: comic.titulo ?? '',
      numeroEdicion: comic.numeroEdicion ?? '',
      fechaPublicacion: comic.fechaPublicacion ?? '',
      precio: comic.precio ?? '',
      esPrimeraEdicion: comic.esPrimeraEdicion ?? false,
      editorialId: comic.editorial?.id ?? '',
    });
  };

  const eliminar = async (comic) => {
    if (!window.confirm(`¿Eliminar el cómic "${comic.titulo}"?`)) return;
    setError('');
    try {
      await comicsApi.eliminar(comic.id);
      if (idEditando === comic.id) limpiarFormulario();
      cargarComics();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section>
      <h2>Cómics</h2>

      <form className="formulario" onSubmit={manejarEnvio}>
        <h3>{idEditando ? 'Editar cómic' : 'Nuevo cómic'}</h3>

        <label>
          Título
          <input name="titulo" value={formulario.titulo} onChange={manejarCambio} required />
        </label>
        <label>
          Número de edición
          <input
            name="numeroEdicion"
            type="number"
            value={formulario.numeroEdicion}
            onChange={manejarCambio}
            required
          />
        </label>
        <label>
          Fecha de publicación
          <input
            name="fechaPublicacion"
            type="date"
            value={formulario.fechaPublicacion}
            onChange={manejarCambio}
            required
          />
        </label>
        <label>
          Precio
          <input
            name="precio"
            type="number"
            step="0.01"
            min="0"
            value={formulario.precio}
            onChange={manejarCambio}
            required
          />
        </label>
        <label>
          Editorial
          <select name="editorialId" value={formulario.editorialId} onChange={manejarCambio} required>
            <option value="">-- Selecciona una editorial --</option>
            {editoriales.map((editorial) => (
              <option key={editorial.id} value={editorial.id}>
                {editorial.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="checkbox">
          <input
            name="esPrimeraEdicion"
            type="checkbox"
            checked={formulario.esPrimeraEdicion}
            onChange={manejarCambio}
          />
          Primera edición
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
            <th>Título</th>
            <th>N.º edición</th>
            <th>Publicación</th>
            <th>Precio</th>
            <th>1.ª edición</th>
            <th>Editorial</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {comics.length === 0 ? (
            <tr>
              <td colSpan="7">No hay cómics registrados.</td>
            </tr>
          ) : (
            comics.map((comic) => (
              <tr key={comic.id}>
                <td>{comic.titulo}</td>
                <td>{comic.numeroEdicion}</td>
                <td>{comic.fechaPublicacion}</td>
                <td>${comic.precio?.toFixed(2)}</td>
                <td>{comic.esPrimeraEdicion ? 'Sí' : 'No'}</td>
                <td>{comic.editorial?.nombre ?? 'Sin editorial'}</td>
                <td className="acciones">
                  <button onClick={() => editar(comic)}>Editar</button>
                  <button className="peligro" onClick={() => eliminar(comic)}>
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

export default Comics;
