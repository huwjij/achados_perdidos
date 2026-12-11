import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut
  } from 'firebase/auth';
  
  import { auth } from './firebaseConfig';
  
  export async function cadastrarUsuario(email, senha) {
    try {
      await createUserWithEmailAndPassword(auth, email, senha);
      return true;
    } catch (erro) {
      console.log('Erro ao cadastrar:', erro);
      return false;
    }
  }
  
  export async function entrarUsuario(email, senha) {
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      return true;
    } catch (erro) {
      console.log('Erro ao entrar:', erro);
      return false;
    }
  }
  
  export async function sairUsuario() {
    try {
      await signOut(auth);
      return true;
    } catch (erro) {
      console.log('Erro ao sair:', erro);
      return false;
    }
  }
  