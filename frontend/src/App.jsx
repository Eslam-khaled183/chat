
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import { useContext, useMemo, useState } from "react";
import { ThemeProvider, createTheme, CssBaseline } from "@mui/material";

import { ThemeContext, ThemeProviderWrapper } from "./pages/ThemeContext";
import Root from "./root";
import RegisterPage from "./pages/RegisterPage";
import ChatLayout from "./pages/ChatLayout";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./components/ProfilePage";
import EditProfile from "./components/EditProfile";
import WelcomePage from "./components/WelcomePage";
import NotFound from "./components/NotFound";

// protected route for authenticated users
function GuestRoute({ children }) {
  const token = localStorage.getItem("token");

  if (token) {
    return <Navigate to="/chat" replace />;
  }

  return children;
}

function App() {
  return (
    <ThemeProviderWrapper>
      <InnerApp />
    </ThemeProviderWrapper>
  );
}

function InnerApp() {
  const { isDarkMode } = useContext(ThemeContext);

  const [currentUser, setCurrentUser] = useState(null);
  const [chatWith, setChatWith] = useState(null);

  // create a theme based on the current mode
  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? "dark" : "light",
        },
      }),
    [isDarkMode]
  );

  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<Root />}>
        <Route index element={<WelcomePage />} />

        <Route path="register" element={<RegisterPage />} />

        <Route
          path="login"
          element={
            <GuestRoute>
              <LoginPage setCurrentUser={setCurrentUser} />
            </GuestRoute>
          }
        />

        <Route path="not" element={<NotFound />} />

        <Route path="edit" element={<EditProfile />} />

        <Route
          path="chat"
          element={
            <ChatLayout
              currentUser={currentUser}
              setCurrentUser={setCurrentUser}
              chatWith={chatWith}
              setChatWith={setChatWith}
            />
          }
        />

        <Route
          path="profile/:id"
          element={<ProfilePage chatWith={chatWith} />}
        />
      </Route>
    )
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RouterProvider router={router} />
    </ThemeProvider>
  );
}

export default App;
