import {
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  doc,
  updateDoc,
  deleteDoc,
  where,
} from 'firebase/firestore';

import { db } from './firebaseConfig';

// Cadastrar objeto
export async function cadastrarObjeto(dados) {
  try {
    await addDoc(collection(db, 'objetos'), {
      tipo: dados.tipo,
      nome: dados.nome,
      descricao: dados.descricao,
      local: dados.local,
      usuarioId: dados.usuarioId,
      status: 'ativo',
      criadoEm: serverTimestamp(),
    });

    console.log('Objeto cadastrado com sucesso!');
    return true;

  } catch (erro) {
    console.log('Erro ao cadastrar objeto:', erro);
    return false;
  }
}

// Buscar todos os objetos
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

// Buscar objetos de um usuário
export async function buscarObjetosUsuario(usuarioId) {
  try {
    const consulta = query(
      collection(db, 'objetos'),
      where('usuarioId', '==', usuarioId),
      orderBy('criadoEm', 'desc')
    );

    const resultado = await getDocs(consulta);

    return resultado.docs.map((documento) => ({
      id: documento.id,
      ...documento.data(),
    }));

  } catch (erro) {
    console.log('Erro ao buscar objetos do usuário:', erro);
    return [];
  }
}

// Editar objeto
export async function editarObjeto(id, dados) {
  try {
    const referencia = doc(db, 'objetos', id);

    await updateDoc(referencia, {
      nome: dados.nome,
      descricao: dados.descricao,
      local: dados.local,
      tipo: dados.tipo,
    });

    console.log('Objeto atualizado com sucesso!');
    return true;

  } catch (erro) {
    console.log('Erro ao atualizar objeto:', erro);
    return false;
  }
}

// Concluir objeto
export async function concluirObjeto(id) {
  try {
    const referencia = doc(db, 'objetos', id);

    await updateDoc(referencia, {
      status: 'resolvido',
    });

    console.log('Objeto concluído com sucesso!');
    return true;

  } catch (erro) {
    console.log('Erro ao concluir objeto:', erro);
    return false;
  }
}

// Excluir objeto
export async function excluirObjeto(id) {
  try {
    const referencia = doc(db, 'objetos', id);

    await deleteDoc(referencia);

    console.log('Objeto excluído com sucesso!');
    return true;

  } catch (erro) {
    console.log('Erro ao excluir objeto:', erro);
    return false;
  }
}

  