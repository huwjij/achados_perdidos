
import { collection, getDocs } from 'firebase/firestore';
import { db } from './firebaseConfig';

export async function testarFirestore() {
  try {
    const resultado = await getDocs(collection(db, 'teste_conexao'));

    console.log('Firebase conectado com sucesso!');
    console.log('Documentos encontrados:', resultado.size);

  } catch (erro) {
    console.log('Erro na conexão com Firebase:', erro.code, erro.message);
  }
}
