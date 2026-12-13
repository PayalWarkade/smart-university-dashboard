import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import { supabase } from "../lib/supabase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  // Listen for authentication changes
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  // Fetch the logged-in user's profile
  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      setProfileLoading(true);
      setProfileError(null);
      setProfile(null);

      if (!userId) {
        setProfileLoading(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, email, role")
          .eq("id", userId)
          .single();

        if (error) throw error;

        if (active) {
          setProfile(data);
          console.log("User role:", data.role);
        }
      } catch (error) {
        if (active) {
          console.error("Profile fetch failed:", error.message);
          setProfileError(error.message);
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    fetchProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  // Logout function
  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setProfile(null);
  };

  const currentProfile =
    profile?.id === userId ? profile : null;

  const value = {
    session,
    user: session?.user ?? null,
    profile: currentProfile,
    role: currentProfile?.role ?? null,
    loading:
      loading ||
      profileLoading ||
      Boolean(profile && profile.id !== userId),
    profileError,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}