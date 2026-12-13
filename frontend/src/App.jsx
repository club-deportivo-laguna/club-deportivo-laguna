import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Inicio from './pages/Inicio.jsx';
import Listado from './pages/Listado.jsx';
import Detalle from './pages/Detalle.jsx';
import Alta from './pages/Alta.jsx';
import Editar from './pages/Editar.jsx';
import Login from './pages/Login.jsx';
import Registro from './pages/Registro.jsx';
import NotFound from './pages/NotFound.jsx';
import RutaProtegida from './components/RutaProtegida.jsx';
import ScrollArriba from './components/ScrollArriba.jsx';
import { NOMBRE_APP } from './config.js';

// Rutas de docs/API.md §5. Alta y Editar requieren sesión (FE-08).
export default function App() {
  return (
    <div className="app">
      <ScrollArriba />
      <Navbar />
      <main className="contenido">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/equipos" element={<Listado />} />
          <Route
            path="/equipos/nuevo"
            element={
              <RutaProtegida>
                <Alta />
              </RutaProtegida>
            }
          />
          <Route path="/equipos/:id" element={<Detalle />} />
          <Route
            path="/equipos/:id/editar"
            element={
              <RutaProtegida>
                <Editar />
              </RutaProtegida>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="pie">
        {NOMBRE_APP} · Proyecto 12 · Desarrollo Web FullStack I · ITL
      </footer>
    </div>
  );
}
