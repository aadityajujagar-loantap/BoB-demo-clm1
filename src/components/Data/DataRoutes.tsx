import { Route, Routes } from "react-router-dom";
import Layout from "../Layout";
import DataPage from "./DataPage";
import NotFound from "../NotFound";

const DataRoutes = () => {
  return (
    <>
      <Routes>
        <Route
          path=""
          element={
            <Layout>
              <DataPage />
            </Layout>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

export default DataRoutes;
