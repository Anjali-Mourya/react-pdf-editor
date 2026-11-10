
import { useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signOut,
  signInAnonymously,
} from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, db } from "./firebase";

const LOGIN_URL = import.meta.env.VITE_LOGIN_URL;
const IS_PRODUCTION = import.meta.env.PROD;

const ADMIN_PHONE = "+919876980108";

function AuthGuard({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let active = true;
    let redirecting = false;
    let anonymousSignInStarted = false;

    const redirectToLogin = async () => {
      if (redirecting) return;

      redirecting = true;

      try {
        await signOut(auth);
      } catch (error) {
        console.error("Sign out error:", error);
      }

      if (active) {
        window.location.replace(LOGIN_URL);
      }
    };

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active || redirecting) return;

      // console.log("Auth State:", user);
      // console.log("UID:", user?.uid);
      // console.log("Is Anonymous:", user?.isAnonymous);

      // LOCALHOST: Anonymous authentication
      if (!IS_PRODUCTION) {
        if (!user) {
          if (anonymousSignInStarted) return;

          anonymousSignInStarted = true;

          try {
            const result = await signInAnonymously(auth);

            if (active) {
              console.log("Anonymous login successful:", result.user.uid);
              setIsAuthenticated(true);
              setLoading(false);
            }
          } catch (error) {
            console.error("Anonymous login failed:", error);

            if (active) {
              setAuthError(error.message);
              setLoading(false);
            }
          }

          return;
        }

        if (user.isAnonymous) {
          setIsAuthenticated(true);
          setLoading(false);
        } else {
          await signOut(auth);
        }

        return;
      }

      // PRODUCTION: Existing login and OTP verification
      if (!user) {
        await redirectToLogin();
        return;
      }

      // Only office admin requires daily OTP
      if (user.phoneNumber === ADMIN_PHONE) {
        try {
          const today = new Date().toDateString();

          const twoFARef = ref(db, `twoFA/${user.uid}`);
          const snapshot = await get(twoFARef);

          if (!active) return;

          const data = snapshot.exists() ? snapshot.val() : null;

          if (data?.lastVerified !== today) {
            await redirectToLogin();
            return;
          }
        } catch (error) {
          console.error("2FA verification check failed:", error);
          await redirectToLogin();
          return;
        }
      }

      if (active) {
        setIsAuthenticated(true);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  if (authError) {
    return <div>Authentication failed: {authError}</div>;
  }

  return isAuthenticated ? children : null;
}

export default AuthGuard;
