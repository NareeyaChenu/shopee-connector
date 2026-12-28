import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/Layout";
import Authorize from "./pages/Authorize";
import ConnectSuccess from "./pages/ConnectSuccess";
import ShopeeCallback from "./pages/ShopeeCallback";
import MockShopeeAuthorize from "./pages/MockShopeeAuthorize";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Orders from "./pages/Orders";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/connect" element={<Authorize />} />
          <Route path="/connect-success" element={<ConnectSuccess />} />
        </Route>
        <Route path="/shopee/callback" element={<ShopeeCallback />} />
        <Route path="/mock-shopee/authorize" element={<MockShopeeAuthorize />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
