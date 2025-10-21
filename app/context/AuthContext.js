import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { normalizeUid, normalizeUidForQuery } from '../utils/uid';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        const currentUser = data?.session?.user ?? null;
        setUser(currentUser);
        // If user exists, upsert profile and log sign-in and refresh admin flag
        if (currentUser) {
          await upsertProfileAndAudit('sign_in', currentUser);
          const p = await fetchProfile(currentUser.id);
          setIsAdmin(Boolean(p?.is_admin));
        } else {
          setIsAdmin(false);
        }
      } catch (e) {
        console.error('Auth load error', e);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        // Upsert and audit sign-in/up events
        try {
          await upsertProfileAndAudit(event, nextUser);
          const p = await fetchProfile(nextUser.id);
          setIsAdmin(Boolean(p?.is_admin));
        } catch (e) {
          console.error('Profile/audit upsert error', e);
        }
      } else {
        setIsAdmin(false);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe?.();
    };
  }, []);

  const signOut = async () => {
    try {
      // If we're a local guest session, just clear without calling Supabase
      if (user && user.id === 'guest') {
        setUser(null);
        return;
      }
      await supabase.auth.signOut();
      setUser(null);
    } catch (e) {
      console.error('Sign out error', e);
    }
  };

  const signInAsGuest = async () => {
    // Local guest session (no backend) - sets a lightweight user object so AppStack renders
    setUser({ id: 'guest', email: 'guest@local' });
  };

  // helper: upsert profile and insert an auth_events row
  const upsertProfileAndAudit = async (eventType, userObj) => {
    if (!userObj || userObj.id === 'guest') return;
    const uid = normalizeUid(userObj.id);
    try {
      const upsertRes = await supabase.from('profiles').upsert({
        id: uid,
        email: userObj.email,
        full_name: userObj.user_metadata?.full_name ?? null,
        last_sign_in_at: new Date().toISOString(),
      });
      if (upsertRes.error) console.warn('profiles.upsert error', upsertRes.error);
      else console.debug('profiles.upsert ok', upsertRes.data);

      const auditRes = await supabase.from('auth_events').insert({
        user_id: uid,
        email: userObj.email,
        event_type: eventType || 'sign_in',
      });
      if (auditRes.error) console.warn('auth_events.insert error', auditRes.error);
      else console.debug('auth_events.insert ok');
    } catch (e) {
      console.error('upsertProfileAndAudit error', e);
    }
  };

  // helper: fetch profile to determine admin status
  const fetchProfile = async (uid) => {
    if (!uid) return null;
    const nid = normalizeUidForQuery(uid);
    try {
      const resp = await supabase.from('profiles').select('is_admin').eq('id', nid).single();
      // Log result for debugging admin detection
      console.debug('fetchProfile query', { nid, resp });
      if (resp.error) {
        console.warn('fetchProfile error', resp.error);
        return null;
      }
      return resp.data;
    } catch (e) {
      console.error('fetchProfile exception', e);
      return null;
    }
  };

  // helper: refresh the isAdmin flag for the current user
  const refreshIsAdmin = async () => {
    try {
      if (!user || user.id === 'guest') {
        setIsAdmin(false);
        return false;
      }
      // normalize the user id when checking
      const p = await fetchProfile(user.id);
      const admin = Boolean(p?.is_admin);
      console.debug('refreshIsAdmin', { userId: user.id, normalized: normalizeUidForQuery(user.id), profile: p, admin });
      setIsAdmin(admin);
      return admin;
    } catch (e) {
      console.error('refreshIsAdmin error', e);
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, signOut, signInAsGuest, fetchProfile, refreshIsAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

export default AuthContext;
