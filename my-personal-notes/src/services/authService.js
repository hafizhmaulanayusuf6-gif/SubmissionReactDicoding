import { isSupabaseConfigured, requireSupabase, supabase } from '../lib/supabase';

const formatAuthError = (error, fallback) => {
  if (!error) return fallback;
  const message = error.message || fallback;
  if (message.toLowerCase().includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (message.toLowerCase().includes('email not confirmed')) {
    return 'Please confirm your email address using the link sent to your inbox before signing in.';
  }
  return message;
};

const getSession = async () => {
  if (!isSupabaseConfigured || !supabase) {
    return { session: null, user: null };
  }
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(formatAuthError(error, 'Failed to restore your session.'));
  }
  return {
    session: data.session,
    user: data.session?.user ?? null,
  };
};

const onAuthStateChange = (callback) => {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const { data } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => data.subscription.unsubscribe();
};

const signIn = async ({ email, password }) => {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Unable to sign in right now.'));
  }

  return {
    user: data.user,
    session: data.session,
  };
};

const signUp = async ({ email, password }) => {
  const client = requireSupabase();
  const { data, error } = await client.auth.signUp({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(formatAuthError(error, 'Unable to create your account.'));
  }

  // Supabase returns a user with no session when email confirmation is enabled
  const needsEmailConfirmation = Boolean(data.user && !data.session);

  return {
    user: data.user,
    session: data.session,
    needsEmailConfirmation,
  };
};

const signOut = async () => {
  if (!isSupabaseConfigured || !supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(formatAuthError(error, 'Failed to sign out.'));
  }
};

export {
  getSession,
  onAuthStateChange,
  signIn,
  signUp,
  signOut,
};
