import {
    collection,
    addDoc,
    serverTimestamp,
    getDocs,
    query,
    orderBy
  } from 'firebase/firestore';
import { db } from './firebaseConfig';

export async function cadastrarObjeto(dados) {
  try {
    await addDoc(collection(db, 'objetos'), {
      tipo: dados.tipo,
      nome: dados.nome,
      descricao: dados.descricao,
      local: dados.local,
      criadoEm: serverTimestamp(),
    });

    console.log('Objeto cadastrado com sucesso!');
    return true;

  } catch (erro) {
    console.log('Erro ao cadastrar objeto:', erro);
    return false;
  }
}


export async function buscarObjetos() {
    try {
      const consulta = query(
        collection(db, 'objetos'),
        orderBy('criadoEm', 'desc')
      );
  
      const resultado = await getDocs(consulta);
  
      return resultado.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      }));
  
    } catch (erro) {
      console.log('Erro ao buscar objetos:', erro);
      return [];
    }
}
  