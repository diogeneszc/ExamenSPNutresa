// Aviso de error como cartela de cómic: amarillo, contorno grueso y una
// onomatopeya. role="alert" hace que los lectores de pantalla lo anuncien.
function MensajeError({ mensaje }) {
  if (!mensaje) return null;

  return (
    <div
      role="alert"
      className="mb-8 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-3 border-tinta bg-amarillo-pow px-4 py-3 shadow-boton"
    >
      <span className="font-rotulo text-2xl leading-none tracking-wide text-rojo-benday">¡CRASH!</span>
      <p className="font-semibold">{mensaje}</p>
    </div>
  );
}

export default MensajeError;
