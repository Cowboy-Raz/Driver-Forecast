import { Outlet, Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import HomePage from "./pages/HomePage.jsx";
import ForecastPage from "./pages/ForecastPage.jsx";
import HourlyView from "./pages/HourlyView.jsx";
import BestHoursView from "./pages/BestHoursView.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

/** Shared page frame: nav bar on top, footer with data attribution at the bottom. */
function Layout() {
  return (
    <>
      <NavBar />
      <main className="container main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container">
          Weather data by{" "}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
            Open-Meteo.com
          </a>{" "}
          (CC BY 4.0) · ShiftCast is a planning aid, not a safety rating.
        </div>
      </footer>
    </>
  );
}

/*
 * Route map
 *   /                                 HomePage       city search (+ recent cities)
 *   /forecast/:lat/:lon               ForecastPage   fetches forecast, renders a child view:
 *        (index)                         HourlyView     hour-by-hour scores
 *        best-hours                      BestHoursView  best shift windows
 *   /about                            AboutPage      how the score is calculated
 *   *                                 NotFoundPage
 */
function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="forecast/:lat/:lon" element={<ForecastPage />}>
          <Route index element={<HourlyView />} />
          <Route path="best-hours" element={<BestHoursView />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
