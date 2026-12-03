import { useState } from 'react';
import Editoriales from './components/Editoriales';
import Comics from './components/Comics';
import './App.css';

function App() {
  // Vista activa: 'editoriales' o 'comics'
  const [vista, setVista] = useState('editoriales');

  return (
    <div className="app">
      <header className="encabezado">
        <h1>💥 Universo Cómic</h1>
        <nav>
          <button
            className={vista === 'editoriales' ? 'activo' : ''}
            onClick={() => setVista('editoriales')}
          >
            Editoriales
          </button>
          <button className={vista === 'comics' ? 'activo' : ''} onClick={() => setVista('comics')}>
            Cómics
          </button>
        </nav>
      </header>

      <main>{vista === 'editoriales' ? <Editoriales /> : <Comics />}</main>
    </div>
  );
}

export default App;
