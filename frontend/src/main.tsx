import App from "./App.jsx";
import "./App.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import store from "./store/index.ts";
import { Route, RouterProvider, createRoutesFromElements, createBrowserRouter } from "react-router-dom";
import { GoogleOAuthProvider } from "@react-oauth/google";

import Login from "./pages/auth/Login.tsx";
import Registration from "./pages/auth/Registration.tsx";
import UserRoutes from "./pages/user/UserRoutes.tsx";
import AdminRoutes from "./pages/admin/AdminRoutes.tsx"
import Account from "./pages/user/Account.tsx";
import ErrorPage from "./pages/Error404.tsx";
import Users from "./pages/admin/Users.tsx";
import SurveyCreation from "./pages/user/SurveyCreation.tsx";
import VerifyAccount from "./pages/auth/VerifyAccount.tsx";
import Verified from "./pages/auth/verifiedAccount.tsx";
import AnswerSurvey from "./pages/AnswerSurvey.tsx";
import ForgotPassword from "./pages/auth/ForgotPassWord.tsx";
import ResetPassWord from "./pages/auth/ResetPassWord.tsx";
import ThanksPage from "./pages/ThanksPage.tsx";
import ResultPage from "./pages/user/ResultPage.tsx";
import Preview from "./pages/user/Preview.tsx";
import AlreadyAnswered from "./pages/AlreadyAnswered.tsx";
import TemplateListPage from "./pages/user/TemplateListPage.tsx";

import SharedResults from "./pages/user/SharedResults.tsx";
import UserDashboard from "./pages/user/Dashboard.tsx";
import AdminDashboard from "./pages/admin/Dashboard.tsx";
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<App />}>
      <Route path="login" element={<Login />} />
      <Route path="register" element={<Registration />} />
      <Route path="users" element={<Users />} />
      <Route path="survey-creation" element={<SurveyCreation />} />
      <Route path="verify" element={<VerifyAccount />} />
      <Route path="verified/:token" element={<Verified />} />
      <Route path="survey-creation/:surveyId" element={<SurveyCreation />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="reset-password/:token" element={<ResetPassWord />} />
      <Route path="verify" element={<VerifyAccount />} />
      <Route path="verified/:token" element={<Verified />} />
      <Route path="error404" element={<ErrorPage />} />
      <Route path="survey/:surveyId/:surveyName/:anonId" element={<AnswerSurvey />} />
      <Route path="thankyou" element={<ThanksPage />} />
      <Route path="already-answered" element={<AlreadyAnswered />} />
      <Route element={<AdminRoutes />}>
        <Route path="/dashboard" element={< AdminDashboard />} />
        <Route path="/admin/survey-creation/:surveyId" element={<SurveyCreation />} />
        <Route path="/admin/account" element={< Account />} />
      </Route>
      <Route element={<UserRoutes />}>
        <Route path="account" element={<Account />} />
        <Route path="/" element={<UserDashboard />} />
        <Route path="survey-creation/:surveyId" element={<SurveyCreation />} />
        <Route path="result/:surveyId/:surveyName" element={<ResultPage />} />
        <Route path="survey-creation" element={<SurveyCreation />} />
        <Route path="preview/:surveyId/:surveyName" element={<Preview />} />
        <Route path="shared-results" element={<SharedResults />} />
        <Route path="/survey-template" element={<TemplateListPage />} />
      </Route>
    </Route>,
  ),
);

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
        <Provider store={store}>
          <RouterProvider router={router} />
        </Provider>
      </GoogleOAuthProvider>
    </StrictMode>,
  );
}