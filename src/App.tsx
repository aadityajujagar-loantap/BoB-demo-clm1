import { Navigate, Route, Routes } from "react-router-dom";
import "./App.css";

import NotFound from "./components/NotFound";
import NBFCRoutes from "./components/NBFC/NBFCRoutes";
import OverviewRoutes from "./components/Overview/OverviewRoutes";
import ApplicationRoutes from "./components/Application/ApplicationRoutes";
import ManagerUserRoutes from "./components/Manager User/ManagerUserRoutes";
import ReportRoutes from "./components/Reports/ReportRoutes";
import HelpRoutes from "./components/Help/HelpRoutes";
import UploadPoolFileRoutes from "./components/Upload Pool File/UploadPoolFileRoutes";
import BreRoutes from "./components/Bre/BreRoutes";
import LendingRateRoutes from "./components/LendingRateConfiguration/LendingRateRoute";
import AuthScreens from "./components/login/AuthScreens";
import ApiDocumentationRoutes from "./components/API-Documentation/ApiDocumentationRoutes";
import PrivateRoutes from "./components/HOC/PrivateRoutes";
import LoanAccountRoutes from "./components/LoanAccount/LoanAccountRoutes";
import ActivitiesRoutes from "./components/Activity/ActivityRoutes";
import CollectionFileRoutes from "./components/Collection/CollectionFileRoutes";
import ForclosureRoutes from "./components/Forclosure/ForclosureRoutes";
import { useSelector } from "react-redux";
import type { RootState } from "./redux/store";
import useNetworkStatus from "./hooks/useNetworkStatus";
import { OfflineState } from "./components/Error";
import GoldRateRoutes from "./components/GoldRate/GoldrateRoutes";
import DataRoutes from "./components/Data/DataRoutes";
import { useEffect, useState } from "react";
import { useStaticSessionGuard } from "./hooks/useStaticSessionGuard";
import MobileBlocked from "./components/MobileBlocked";
import FullScreenLoader from "./components/ui/FullScreenLoader";
import Layout from "./components/Layout";
import PoolBatchView from "./components/PoolBatchView";
import LoanApplicationsPage, { LoanApplicationDetailPage } from "./components/LoanApplicationsPage";
import BatchListPage from "./components/BatchListPage";

type AppAuthUser = {
  user_type?: string;
};

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Opera Mini|IEMobile/i.test(
    navigator.userAgent
  );
}

function App() {
  useStaticSessionGuard();

  const { user, initialized } = useSelector((state: RootState) => state.auth) as {
    user: AppAuthUser | null;
    initialized: boolean;
  };
  
  // 🔄 Initial Auth Check: Wait for profile to load before rendering anything
  // We skip only if:
  // 1. We've already tried and found no user (initialized && !user)
  // 2. OR We have a user AND they have a user_type (full profile loaded)
  const [isBlocked, setIsBlocked] = useState(false);
  const isOnline = useNetworkStatus();

  useEffect(() => {
    setIsBlocked(isMobileDevice());
  }, []);

  // 1. Check for Mobile Device
  if (isBlocked) {  
    return <MobileBlocked />;
  }

  // 2. Check for Connectivity
  if (!isOnline) {
    return <OfflineState />;
  }

  // 3. Wait for Initial Auth Verification
  if (!initialized) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/*" element={<AuthScreens />} />
      </Routes>
    );
  }

  const batchListRoutes = (
    <>
      <Route
        path="/batch-list"
        element={
          <PrivateRoutes>
            <Layout>
              <BatchListPage />
            </Layout>
          </PrivateRoutes>
        }
      />
      <Route
        path="/batch-list/:batchId"
        element={
          <PrivateRoutes>
            <Layout>
              <PoolBatchView />
            </Layout>
          </PrivateRoutes>
        }
      />
    </>
  );

  const loanListRoutes = (
    <>
      <Route
        path="/loan-lists"
        element={
          <PrivateRoutes>
            <Layout>
              <LoanApplicationsPage />
            </Layout>
          </PrivateRoutes>
        }
      />
      <Route
        path="/loan-lists/:batchId"
        element={
          <PrivateRoutes>
            <Layout>
              <LoanApplicationsPage />
            </Layout>
          </PrivateRoutes>
        }
      />
      <Route
        path="/loan-lists/:batchId/:appId"
        element={
          <PrivateRoutes>
            <Layout>
              <LoanApplicationDetailPage />
            </Layout>
          </PrivateRoutes>
        }
      />
    </>
  );

  if (user.user_type == "nbfc") {
    return (
      <>
        <Routes>
          <Route path="/" element={<AuthScreens />} />
          <Route path="/overview/*" element={<PrivateRoutes><OverviewRoutes /></PrivateRoutes>} />
          <Route path="/*" element={<PrivateRoutes><NBFCRoutes /></PrivateRoutes>} />
          <Route path="/upload-pool-file/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/applications/*" element={<PrivateRoutes><ApplicationRoutes /></PrivateRoutes>} />
          <Route path="/loans/*" element={<PrivateRoutes><LoanAccountRoutes /></PrivateRoutes>} />
          {/* <Route path="/manage-user/*" element={<PrivateRoutes><ManagerUserRoutes /></PrivateRoutes>} /> */}
          <Route path="/api-documentation/*" element={<PrivateRoutes><ApiDocumentationRoutes /></PrivateRoutes>} />
          <Route path="/reports/*" element={<PrivateRoutes><ReportRoutes /></PrivateRoutes>} />
          <Route path="/help/*" element={<PrivateRoutes><HelpRoutes /></PrivateRoutes>} />
          <Route path="/bre" element={<PrivateRoutes><BreRoutes /></PrivateRoutes>} />
          <Route path="/gold-rate" element={<PrivateRoutes><GoldRateRoutes /></PrivateRoutes>} />
          <Route path="/data/*" element={<PrivateRoutes><DataRoutes /></PrivateRoutes>} />
          {/* <Route path="/rlr-config/*" element={<PrivateRoutes><LendingRateRoutes /></PrivateRoutes>} /> */}
          {/* <Route path="/activity/*" element={<PrivateRoutes><ActivitiesRoutes /></PrivateRoutes>} /> */}
          <Route path="/uploads/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/collection/*" element={<PrivateRoutes><CollectionFileRoutes /></PrivateRoutes>} />
          <Route path="/forclosure/*" element={<PrivateRoutes><ForclosureRoutes /></PrivateRoutes>} />
          {batchListRoutes}
          {loanListRoutes}
          {/* <Route path="/nbfc/nbfc-list" element={<NbfcList/>} /> */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    );
  } else if (user.user_type == "bank") {
    return (
      <>
        <Routes>
          <Route path="/" element={<AuthScreens />} />
          <Route path="/overview/*" element={<PrivateRoutes><OverviewRoutes /></PrivateRoutes>} />
          <Route path="/*" element={<PrivateRoutes><NBFCRoutes /></PrivateRoutes>} />
          <Route path="/upload-pool-file/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/applications/*" element={<PrivateRoutes><ApplicationRoutes /></PrivateRoutes>} />
          <Route path="/loans/*" element={<PrivateRoutes><LoanAccountRoutes /></PrivateRoutes>} />
          {/* <Route path="/manage-user/*" element={<PrivateRoutes><ManagerUserRoutes /></PrivateRoutes>} /> */}
          <Route path="/api-documentation/*" element={<PrivateRoutes><ApiDocumentationRoutes /></PrivateRoutes>} />
          <Route path="/reports/*" element={<PrivateRoutes><ReportRoutes /></PrivateRoutes>} />
          <Route path="/help/*" element={<PrivateRoutes><HelpRoutes /></PrivateRoutes>} />
          <Route path="/bre" element={<PrivateRoutes><BreRoutes /></PrivateRoutes>} />
          <Route path="/gold-rate" element={<PrivateRoutes><GoldRateRoutes /></PrivateRoutes>} />
          <Route path="/data/*" element={<PrivateRoutes><DataRoutes /></PrivateRoutes>} />
          {/* <Route path="/rlr-config/*" element={<PrivateRoutes><LendingRateRoutes /></PrivateRoutes>} /> */}
          {/* <Route path="/activity/*" element={<PrivateRoutes><ActivitiesRoutes /></PrivateRoutes>} /> */}
          <Route path="/uploads/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/collection/*" element={<PrivateRoutes><CollectionFileRoutes /></PrivateRoutes>} />
          <Route path="/forclosure/*" element={<PrivateRoutes><ForclosureRoutes /></PrivateRoutes>} />
          {batchListRoutes}
          {loanListRoutes}
          {/* <Route path="/nbfc/nbfc-list" element={<NbfcList/>} /> */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    );
  } else {
    return (
      <>
        <Routes>
          <Route path="/" element={<AuthScreens />} />
          <Route path="/overview/*" element={<PrivateRoutes><OverviewRoutes /></PrivateRoutes>} />
          <Route path="/*" element={<PrivateRoutes><NBFCRoutes /></PrivateRoutes>} />
          <Route path="/upload-pool-file/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/applications/*" element={<PrivateRoutes><ApplicationRoutes /></PrivateRoutes>} />
          <Route path="/loans/*" element={<PrivateRoutes><LoanAccountRoutes /></PrivateRoutes>} />
          <Route path="/manage-user/*" element={<PrivateRoutes><ManagerUserRoutes /></PrivateRoutes>} />
          <Route path="/api-documentation/*" element={<PrivateRoutes><ApiDocumentationRoutes /></PrivateRoutes>} />
          <Route path="/reports/*" element={<PrivateRoutes><ReportRoutes /></PrivateRoutes>} />
          <Route path="/help/*" element={<PrivateRoutes><HelpRoutes /></PrivateRoutes>} />
          <Route path="/bre" element={<PrivateRoutes><BreRoutes /></PrivateRoutes>} />
          <Route path="/roles-management/*" element={<PrivateRoutes><Navigate to="/manage-user/roles" replace /></PrivateRoutes>} />
          <Route path="/rlr-config/*" element={<PrivateRoutes><LendingRateRoutes /></PrivateRoutes>} />
          <Route path="/activity/*" element={<PrivateRoutes><ActivitiesRoutes /></PrivateRoutes>} />
          <Route path="/uploads/*" element={<PrivateRoutes><UploadPoolFileRoutes /></PrivateRoutes>} />
          <Route path="/collection/*" element={<PrivateRoutes><CollectionFileRoutes /></PrivateRoutes>} />
          <Route path="/forclosure/*" element={<PrivateRoutes><ForclosureRoutes /></PrivateRoutes>} />
          <Route path="/gold-rate" element={<PrivateRoutes><GoldRateRoutes /></PrivateRoutes>} />
          <Route path="/data/*" element={<PrivateRoutes><DataRoutes /></PrivateRoutes>} />
          {batchListRoutes}
          {loanListRoutes}
          {/* <Route path="/nbfc/nbfc-list" element={<NbfcList/>} /> */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </>
    );
  }
}

export default App;
