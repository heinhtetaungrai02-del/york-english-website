/* =========================================================
   YORK ENGLISH — Firebase connection for student accounts.
   Loaded on demand by js/account.js. Firestore layout:
     students/{uid}  { email, name, progress, updatedAt }
     teachers/{uid}  (any content: its existence makes that user a teacher)
   Security rules: see firestore.rules in this folder.
   ========================================================= */
const V = "10.12.2";
const base = `https://www.gstatic.com/firebasejs/${V}/`;

export async function init(config) {
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(base + "firebase-app.js"),
    import(base + "firebase-auth.js"),
    import(base + "firebase-firestore.js")
  ]);
  const app = initializeApp(config);
  const a = auth.getAuth(app);
  const db = fs.getFirestore(app);

  return {
    onAuth(cb) { auth.onAuthStateChanged(a, (u) => cb(u ? { uid: u.uid, email: u.email } : null)); },
    signIn(email, password) { return auth.signInWithEmailAndPassword(a, email, password); },
    signOut() { return auth.signOut(a); },
    sendReset(email) { return auth.sendPasswordResetEmail(a, email); },
    async load(uid) {
      const snap = await fs.getDoc(fs.doc(db, "students", uid));
      return snap.exists() ? snap.data() : null;
    },
    save(uid, data) {
      return fs.setDoc(fs.doc(db, "students", uid), {
        email: data.email,
        name: data.name || "",
        progress: data.progress,
        updatedAt: fs.serverTimestamp()
      });
    },
    async isTeacher(uid) {
      const snap = await fs.getDoc(fs.doc(db, "teachers", uid));
      return snap.exists();
    },
    async listStudents() {
      const snap = await fs.getDocs(fs.collection(db, "students"));
      return snap.docs.map((d) => {
        const x = d.data();
        return { uid: d.id, email: x.email || "", name: x.name || "", progress: x.progress || {}, updatedAt: x.updatedAt && x.updatedAt.toMillis ? x.updatedAt.toMillis() : 0 };
      });
    }
  };
}
