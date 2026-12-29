import { She } from '@/pages/She/She';
import { Route, Routes } from 'react-router-dom';
import { He } from './pages/He/He';

export function App() {
  return (
    <>
      <Routes>
        <Route path="/she" element={<She role="she" />} />
        <Route path="/he" element={<He role="he" />} />
      </Routes>
    </>
  )
}