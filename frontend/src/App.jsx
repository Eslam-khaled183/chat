
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  ThemeProvider,
  createTheme,
  CssBaseline,
} from "@mui/material";

import {
  ThemeContext,
  ThemeProviderWrapper,
} from "./pages/ThemeContext";

import Root from "./root";
import RegisterPage from "./pages/RegisterPage";
import ChatLayout from "./pages/ChatLayout";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./components/ProfilePage";
import EditProfile from "./components/EditProfile";
import WelcomePage from "./components/WelcomePage";
import NotFound from "./components/NotFound";

// Shared application context
const AppContext = createContext(null);

// Prevent logged-in users from opening Login
function GuestRoute({ children }) {
  const token = localStorage.getItem("token");

  if (token) {
    return <Navigate to="/chat" replace />;
  }

  return children;
}

// Login route
function LoginRoute() {
  const { setCurrentUser } = useContext(AppContext);

  return (
    <GuestRoute>
      <LoginPage setCurrentUser={setCurrentUser} />
    </GuestRoute>
  );
}

// Chat route
function ChatRoute() {
  const {
    currentUser,
    setCurrentUser,
    chatWith,
    setChatWith,
  } = useContext(AppContext);

  return (
    <ChatLayout
      currentUser={currentUser}
      setCurrentUser={setCurrentUser}
      chatWith={chatWith}
      setChatWith={setChatWith}
    />
  );
}

// Profile route
function ProfileRoute() {
  const { chatWith } = useContext(AppContext);

  return <ProfilePage chatWith={chatWith} />;
}

// IMPORTANT: Router is created only once
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<Root />}>
      <Route index element={<WelcomePage />} />

      <Route path="register" element={<RegisterPage />} />

      <Route path="login" element={<LoginRoute />} />

      <Route path="not" element={<NotFound />} />

      <Route path="edit" element={<EditProfile />} />

      <Route path="chat" element={<ChatRoute />} />

      <Route
        path="profile/:id"
        element={<ProfileRoute />}
      />
    </Route>
  )
);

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

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? "dark" : "light",
        },
      }),
    [isDarkMode]
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <AppContext.Provider
        value={{
          currentUser,
          setCurrentUser,
          chatWith,
          setChatWith,
        }}
      >
        <RouterProvider router={router} />
      </AppContext.Provider>
    </ThemeProvider>
  );
}

export default App;
