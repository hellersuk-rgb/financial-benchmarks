import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import MethodologyPage from './components/MethodologyPage';
import BenchmarkPage from './components/BenchmarkPage';
import DebugPage from './components/DebugPage';
import './index.css';

function App() {
  return (
    <Router>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/benchmark" element={<BenchmarkPage />} />
          <Route path="/methodology" element={<MethodologyPage />} />
          <Route path="/debug" element={<DebugPage />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
