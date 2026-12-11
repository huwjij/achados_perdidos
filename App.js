import { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import {StyleSheet, Text, View, Pressable, TextInput, Alert } from 'react-native';
import { testarFirestore } from './src/services/testeFirebase';
import {
  cadastrarObjeto,
  buscarObjetos
} from './src/services/objetoService';

export default function App() {

  useEffect(() => {
    testarFirestore();
  }, []);

  const [tela, setTela] = useState('inicio');

  const [tipo, setTipo] = useState('');

  const [nome, setNome] = useState('');

  const [descricao, setDescricao] = useState('');

  const [local, setLocal] = useState('');

  const [objetos, setObjetos] = useState([]);

  const [objetoSelecionado, setObjetoSelecionado] = useState(null);

  function abrirFormulario(tipoObjeto) {
    setTipo(tipoObjeto);
    setNome('');
    setDescricao('');
    setLocal('');
    setTela('formulario');
  }

  async function carregarObjetos() {
    const lista = await buscarObjetos();
    setObjetos(lista);
  }

  function abrirDetalhes(objeto) {
    setObjetoSelecionado(objeto);
    setTela('detalhes');
  }

  useEffect(() => {
    carregarObjetos();
  }, []);

  async function salvarObjeto() {

    if (!nome || !descricao || !local) {
      Alert.alert('Atenção', 'Preencha todos os campos!');
      return;
    }

    const sucesso = await cadastrarObjeto({
      tipo: tipo,
      nome: nome,
      descricao: descricao,
      local: local,
    });

    if (sucesso) {
      Alert.alert('Sucesso!', 'Objeto cadastrado!');

      await carregarObjetos();

      setNome('');
      setDescricao('');
      setLocal('');
      setTela('inicio');

    } else {
      Alert.alert('Erro', 'Não foi possível cadastrar o objeto.');
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {tela === 'inicio' ? (
        <>
          <Text style={styles.titulo}>
            Achados e Perdidos
          </Text>

          <Text style={styles.subtitulo}>
            Encontre o que você procura!
          </Text>

          <View style={styles.opcoes}>

            <Pressable
              style={styles.card}
              onPress={() => abrirFormulario('perdido')}
            >
              <Text style={styles.cardTitulo}>
                Perdi um objeto
              </Text>

              <Text style={styles.cardTexto}>
                Ajude a encontrar algo que você perdeu.
              </Text>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => abrirFormulario('encontrado')}
            >
              <Text style={styles.cardTitulo}>
                Encontrei um objeto
              </Text>

              <Text style={styles.cardTexto}>
                Ajude alguém a recuperar seu pertence.
              </Text>
            </Pressable>

          </View>

          <Text style={styles.secao}>
            Objetos recentes
          </Text>

          {objetos.length === 0 ? (
            <Text style={styles.vazio}>
              Nenhum objeto publicado ainda.
            </Text>
          ) : (
            objetos.map((objeto) => (
              <Pressable
                key={objeto.id}
                style={styles.card}
                onPress={() => abrirDetalhes(objeto)}
              >

                <Text style={styles.cardTitulo}>
                  {objeto.nome}
                </Text>

                <Text style={styles.cardTexto}>
                  Tipo: {objeto.tipo}
                </Text>

                <Text style={styles.cardTexto}>
                  Descrição: {objeto.descricao}
                </Text>

                <Text style={styles.cardTexto}>
                  Local: {objeto.local}
                </Text>

              </Pressable>
            ))
          )}

        </>
      ) : tela === 'formulario' ? (
        <>
          <Text style={styles.titulo}>
            {tipo === 'perdido'
              ? 'Cadastrar objeto perdido'
              : 'Cadastrar objeto encontrado'}
          </Text>

          <Text style={styles.tipoCadastro}>
            {tipo === 'perdido'
              ? 'Você está procurando um objeto perdido.'
              : 'Você encontrou um objeto e quer ajudar alguém.'}
          </Text>

          <TextInput
            style={styles.campo}
            placeholder="Nome do objeto"
            value={nome}
            onChangeText={setNome}
          />

          <TextInput
            style={styles.campoDescricao}
            placeholder="Descreva o objeto..."
            value={descricao}
            onChangeText={setDescricao}
            multiline={true}
            numberOfLines={4}
          />

          <TextInput
            style={styles.campo}
            placeholder="Local onde perdeu ou encontrou"
            value={local}
            onChangeText={setLocal}
          />

          <Pressable
            style={styles.card}
            onPress={salvarObjeto}
          >
            <Text style={styles.cardTitulo}>
              Cadastrar objeto
            </Text>
          </Pressable>

          <Pressable
            style={styles.card}
            onPress={() => setTela('inicio')}
          >
            <Text style={styles.cardTitulo}>
              Voltar
            </Text>
          </Pressable>

        </>
      ) : (
        <>
          <Text style={styles.titulo}>
            Detalhes do objeto
          </Text>

          {objetoSelecionado && (
            <>
              <Text style={styles.cardTitulo}>
                {objetoSelecionado.nome}
              </Text>

              <Text style={styles.cardTexto}>
                Tipo: {objetoSelecionado.tipo}
              </Text>

              <Text style={styles.cardTexto}>
                Descrição: {objetoSelecionado.descricao}
              </Text>

              <Text style={styles.cardTexto}>
                Local: {objetoSelecionado.local}
              </Text>
            </>
          )}

          <Pressable
            style={styles.card}
            onPress={() => setTela('inicio')}
          >
            <Text style={styles.cardTitulo}>
              Voltar
            </Text>
          </Pressable>

        </>
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  tipoCadastro: {
    fontSize: 15,
    color: '#666',
    marginTop: 10,
    marginBottom: 15,
  },

  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 25,
    paddingTop: 70,
  },

  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#252525',
  },

  subtitulo: {
    fontSize: 16,
    color: '#666',
    marginTop: 8,
  },

  opcoes: {
    marginTop: 35,
  },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },

  cardTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },

  cardTexto: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },

  secao: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 25,
  },

  vazio: {
    color: '#888',
    marginTop: 15,
    fontSize: 14,
  },

  campo: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    fontSize: 16,
  },

  campoDescricao: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
    fontSize: 16,
    height: 120,
    textAlignVertical: 'top',
  },

});

