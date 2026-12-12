import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBQ4R_HV5ttqBJnCa28dz7jp2WIA-ZkKKk",
  authDomain: "visioncareai-21759.firebaseapp.com",
  projectId: "visioncareai-21759",
  storageBucket: "visioncareai-21759.firebasestorage.app",
  messagingSenderId: "465811894255",
  appId: "1:465811894255:web:4acf52a4bafb2f3ff7101a",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;