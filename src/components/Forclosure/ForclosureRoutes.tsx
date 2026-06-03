import { Routes, Route } from "react-router-dom";
import Layout from "../Layout";
import NotFound from "../NotFound";
import ForclosureFileUpload from "./ForclosureFileUpload";

const ForclosureFileRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout>
            <ForclosureFileUpload />
          </Layout>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default ForclosureFileRoutes;