import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { configurado } from './lib/supabase'
import { ProvedorSessao, useSessao } from './lib/sessao'
import { ProvedorSinc } from './lib/sinc'
import { ProvedorAreas } from './lib/areas'
import Entrada from './ecras/Entrada'
import PorConfigurar from './ecras/PorConfigurar'
import Hoje from './ecras/Hoje'
import Semana from './ecras/Semana'
import Painel from './ecras/Painel'
import Ciclos from './ecras/Ciclos'
import Horizontes from './ecras/Horizontes'

const SEPARADORES = [
  { para: '/hoje', icone: '◐', texto: 'Hoje' },
  { para: '/semana', icone: '▤', texto: 'Semana' },
  { para: '/painel', icone: '◫', texto: 'Painel' },
  { para: '/ciclos', icone: '◷', texto: 'Ciclos' },
  { para: '/horizontes', icone: '◈', texto: 'Longo' },
]

function Aplicacao() {
  const { utilizador, aCarregar } = useSessao()

  if (aCarregar) {
    return <div className="entrada"><p className="nota">A abrir…</p></div>
  }
  if (!utilizador) return <Entrada />

  return (
    <ProvedorAreas>
      <div className="app">
        <Routes>
          <Route path="/" element={<Navigate to="/hoje" replace />} />
          <Route path="/hoje" element={<Hoje />} />
          <Route path="/semana" element={<Semana />} />
          <Route path="/painel" element={<Painel />} />
          <Route path="/ciclos" element={<Ciclos />} />
          <Route path="/horizontes/*" element={<Horizontes />} />
          <Route path="*" element={<Navigate to="/hoje" replace />} />
        </Routes>
        <nav className="navegacao">
          {SEPARADORES.map((s) => (
            <NavLink
              key={s.para}
              to={s.para}
              className={({ isActive }) => (isActive ? 'activo' : '')}
            >
              <span className="icone">{s.icone}</span>
              {s.texto}
            </NavLink>
          ))}
        </nav>
      </div>
    </ProvedorAreas>
  )
}

export default function App() {
  if (!configurado) return <PorConfigurar />
  return (
    <ProvedorSessao>
      <ProvedorSinc>
        <Aplicacao />
      </ProvedorSinc>
    </ProvedorSessao>
  )
}
