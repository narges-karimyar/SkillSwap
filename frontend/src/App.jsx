import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import Navbar from "./Components/shared/Navbar";
import Footer from "./Components/shared/Footer";
import Home from "./Components/Pages/Home/Home";
import ExploreSkills from "./Components/Pages/ExploreSkills/ExploreSkills";
import FindPeople from "./Components/Pages/FindPeople/FindPeople";
import Login from "./Components/Pages/Auth/Login";
import Register from "./Components/Pages/Auth/Register";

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
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/discover" element={<ExploreSkills />} />
          <Route path="/ExploreSkills" element={<ExploreSkills />} />
          <Route path="/community" element={<FindPeople />} />
        </Route>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
