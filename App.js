import {useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable, TextInput, } from 'react-native';

export default function App(){
  const [tela, setTela] = useState('inicio');

  const [tipo, setTipo] = useState('');

  const [nome, setNome] = useState('');

  const [descricao, setDescricao] = useState('');

  const [local, setLocal] = useState('');

  function abrirFormulario(tipoObjeto) {
    setTipo(tipoObjeto);
    setNome('');
    setDescricao('');
    setLocal('');
    setTela('formulario');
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
  
        <Text style={styles.vazio}>
          Nenhum objeto publicado ainda.
        </Text>
      </>
    ) : (
      <>
        <Text style={styles.titulo}>
          {tipo === 'perdido'
            ? 'Cadastrar objeto perdido'
            : 'Cadastrar objeto encontrado'}
        </Text>
  
        <TextInput
          style={styles.campo}
          placeholder="Nome do objeto"
          value={nome}
          onChangeText={setNome}
        />
  
        <TextInput
          style={styles.campo}
          placeholder="Descrição do objeto"
          value={descricao}
          onChangeText={setDescricao}
        />
  
        <TextInput
          style={styles.campo}
          placeholder="Local onde perdeu ou encontrou"
          value={local}
          onChangeText={setLocal}
        />
  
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

});
