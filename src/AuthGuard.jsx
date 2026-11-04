
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

const LOGIN_URL = import.meta.env.VITE_LOGIN_URL;
const IS_PRODUCTION = import.meta.env.PROD;

function AuthGuard({ children }) {
  const [loading, setLoading] = useState(IS_PRODUCTION);
  const [isAuthenticated, setIsAuthenticated] = useState(!IS_PRODUCTION);

  useEffect(() => {
    // Allow direct access during localhost development
    if (!IS_PRODUCTION) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        window.location.replace(LOGIN_URL);
        return;
      }

      setIsAuthenticated(true);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  return isAuthenticated ? children : null;
}

export default AuthGuard;
