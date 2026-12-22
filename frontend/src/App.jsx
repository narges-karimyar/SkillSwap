import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./Components/shared/Navbar";
import Footer from "./Components/shared/Footer";
import Home from "./Components/Pages/Home/Home";
import ExploreSkills from "./Components/Pages/ExploreSkills/ExploreSkills";
import FindPeople from "./Components/Pages/FindPeople/FindPeople";
import Login from "./Components/Pages/Auth/Login";
import Register from "./Components/Pages/Auth/Register";
import ExchangeDetails from "./Components/Pages/ExchangeDetails/ExchangeDetails";
import ProfileDashboard from "./Components/shared/Profildashbord";
import HowItWorks from "./Components/Pages/HowItWorks/HowItWorks";
import AdminLayout from "./Components/Admin/AdminLayout";
import AdminPage from "./Components/Admin/AdminPage";

function SiteLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
    </>
  );
}

function App() {
  return (
    // <ProfileDashboard />
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/ExploreSkills" element={<ExploreSkills />} />
          <Route path="/exchanges/:id" element={<ExchangeDetails />} />
          <Route path="/community" element={<FindPeople />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />

        <Route path="/profile/*" element={<ProfileDashboard />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminPage />} />
          <Route path="users" element={<AdminPage />} />
          <Route path="exchanges" element={<AdminPage />} />
          <Route path="applications" element={<AdminPage />} />
          <Route path="courses" element={<AdminPage />} />
          <Route path="reports" element={<AdminPage />} />
          <Route path="finance" element={<AdminPage />} />
          <Route path="analytics" element={<AdminPage />} />
          <Route path="activity" element={<AdminPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
