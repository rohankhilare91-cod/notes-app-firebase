import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  collection, addDoc, deleteDoc, doc, onSnapshot, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';

const API_URL = 'https://jsonplaceholder.typicode.com/posts?_limit=5';

function Button({ title, onPress, light }) {
  return (
    <Pressable onPress={onPress} style={[styles.button, light && styles.buttonLight]}>
      <Text style={[styles.buttonText, light && styles.buttonTextLight]}>{title}</Text>
    </Pressable>
  );
}

function friendlyError(code) {
  switch (code) {
    case 'auth/invalid-email': return 'Enter a valid email address.';
    case 'auth/email-already-in-use': return 'This email is already registered. Log in instead.';
    case 'auth/weak-password': return 'Use a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password': return 'Email or password is wrong.';
    case 'auth/network-request-failed': return 'No internet connection.';
    default: return 'Something went wrong. Try again.';
  }
}

function AuthScreen() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setBusy(true);
    setError('');
    try {
      if (isRegister) await createUserWithEmailAndPassword(auth, email.trim(), password);
      else await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      setError(friendlyError(e.code));
    }
    setBusy(false);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{isRegister ? 'Create account' : 'Log in'}</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none"
        keyboardType="email-address" value={email} onChangeText={t => { setEmail(t); setError(''); }} />
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password}
        onChangeText={t => { setPassword(t); setError(''); }} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button title={busy ? 'Please wait...' : isRegister ? 'Register' : 'Log in'} onPress={submit} />
      <Pressable onPress={() => { setIsRegister(!isRegister); setError(''); }}>
        <Text style={styles.link}>
          {isRegister ? 'Already have an account? Log in' : 'New here? Create an account'}
        </Text>
      </Pressable>
    </View>
  );
}

function HomeScreen({ user }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [posts, setPosts] = useState([]);
  const [apiState, setApiState] = useState('loading');

  // Real time notes from Firestore: users/{uid}/notes
  useEffect(() => {
    const q = query(collection(db, 'users', user.uid, 'notes'), orderBy('createdAt', 'desc'));
    return onSnapshot(q, snap => setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  }, [user.uid]);

  // REST API call, JSON response
  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(data => { setPosts(data); setApiState('ok'); })
      .catch(() => setApiState('error'));
  }, []);

  async function addNote() {
    const value = text.trim();
    if (!value) return;
    setText('');
    await addDoc(collection(db, 'users', user.uid, 'notes'), { text: value, createdAt: serverTimestamp() });
  }

  const header = (
    <View>
      <Text style={styles.title}>My notes</Text>
      <Text style={styles.meta}>Logged in as {user.email}</Text>
      <View style={styles.row}>
        <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} placeholder="Write a note"
          value={text} onChangeText={setText} />
        <Button title="Add" onPress={addNote} />
      </View>
    </View>
  );

  const footer = (
    <View style={{ marginTop: 24 }}>
      <Text style={styles.section}>Posts from a REST API</Text>
      {apiState === 'loading' && <ActivityIndicator />}
      {apiState === 'error' && <Text style={styles.error}>Could not load posts. Check your internet.</Text>}
      {posts.map(p => (
        <View key={p.id} style={styles.card}>
          <Text style={styles.cardTitle}>{p.title}</Text>
        </View>
      ))}
      <View style={{ marginTop: 16 }}>
        <Button title="Log out" light onPress={() => signOut(auth)} />
      </View>
    </View>
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: '#fff' }}
      contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 60 }}
      data={notes}
      keyExtractor={n => n.id}
      ListHeaderComponent={header}
      ListFooterComponent={footer}
      ListEmptyComponent={<Text style={styles.empty}>No notes yet. Add your first one.</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { flex: 1 }]}>{item.text}</Text>
          <Pressable onPress={() => deleteDoc(doc(db, 'users', user.uid, 'notes', item.id))}>
            <Text style={styles.delete}>Delete</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setChecking(false); }), []);

  if (checking) return <View style={styles.screen}><ActivityIndicator size="large" /></View>;
  return user ? <HomeScreen user={user} /> : <AuthScreen />;
}

const styles = StyleSheet.create({
  screen: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: '#fff' },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  meta: { color: '#667', marginBottom: 16 },
  section: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#bbc', borderRadius: 8, padding: 12, fontSize: 16, marginBottom: 10 },
  button: { backgroundColor: '#1f5fbf', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 8, alignItems: 'center' },
  buttonLight: { backgroundColor: '#e8edf5' },
  buttonText: { color: '#fff', fontWeight: '700' },
  buttonTextLight: { color: '#1f2a3a' },
  link: { color: '#1f5fbf', textAlign: 'center', marginTop: 16 },
  error: { color: '#c0392b', marginBottom: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10, borderRadius: 10, backgroundColor: '#f2f4f8' },
  cardTitle: { fontSize: 15, color: '#111' },
  delete: { color: '#c0392b', fontWeight: '600' },
  empty: { color: '#667', marginBottom: 10 },
});