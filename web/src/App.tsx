import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AppStateProvider } from './context/AppStateContext'
import { AboutPage } from './pages/AboutPage'
import { CarePage } from './pages/CarePage'
import { CheckInPage } from './pages/CheckInPage'
import { HomePage } from './pages/HomePage'
import { InsightsPage } from './pages/InsightsPage'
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
            <Route path="check-in" element={<CheckInPage />} />
            <Route path="summary" element={<SummaryPage />} />
            <Route path="insights" element={<InsightsPage />} />
            <Route path="care" element={<CarePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStateProvider>
  )
}
