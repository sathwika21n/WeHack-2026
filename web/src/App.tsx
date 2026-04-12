import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppStateProvider } from './context/AppStateContext'
import { AboutPage } from './pages/AboutPage'
import { CarePage } from './pages/CarePage'
import { CheckInPageIntegrated } from './pages/CheckInPageIntegrated'
import { HomePage } from './pages/HomePage'
import { InsightsPageIntegrated } from './pages/InsightsPageIntegrated'
import { SummaryPage } from './pages/SummaryPage'
import { WelcomePage } from './pages/WelcomePage'

export default function App() {
  return (
    <AppStateProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="welcome" element={<WelcomePage />} />
            <Route path="check-in" element={<CheckInPageIntegrated />} />
            <Route path="summary" element={<SummaryPage />} />
            <Route path="insights" element={<InsightsPageIntegrated />} />
            <Route path="care" element={<CarePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  )
}
