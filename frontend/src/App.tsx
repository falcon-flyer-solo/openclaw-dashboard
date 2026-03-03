import { Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Overview from "./pages/Overview";
import Trades from "./pages/Trades";
import Strategies from "./pages/Strategies";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="trades" element={<Trades />} />
        <Route path="strategies" element={<Strategies />} />
      </Route>
    </Routes>
  );
}
