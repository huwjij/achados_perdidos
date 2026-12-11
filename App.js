
import { useState, useEffect } from 'react';
import { cadastrarUsuario, entrarUsuario, sairUsuario } from './src/services/authService';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './src/services/firebaseConfig';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Alert,
  ScrollView
} from 'react-native';
import { testarFirestore } from './src/services/testeFirebase';
import {
  cadastrarObjeto,
  buscarObjetos,
  editarObjeto,
  excluirObjeto
} from './src/services/objetoService';

export default function App() {
  const [tela, setTela] = useState('inicio');

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [usuario, setUsuario] = useState(null);
  const [modoCadastro, setModoCadastro] = useState(false);

  const [tipo, setTipo] = useState('');
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');

  const [objetos, setObjetos] = useState([]);
  const [pesquisa, setPesquisa] = useState('');
  const [filtro, setFiltro] = useState('todos');

  const [objetoSelecionado, setObjetoSelecionado] = useState(null);
  const [objetoEditando, setObjetoEditando] = useState(null);

  useEffect(() => {
    testarFirestore();
  }, []);

  useEffect(() => {
    const verificarUsuario = onAuthStateChanged(auth, (usuarioAtual) => {
      setUsuario(usuarioAtual);

      if (usuarioAtual) {
        setTela('inicio');
      }
    });

    return verificarUsuario;
  }, []);

  useEffect(() => {
    carregarObjetos();
  }, []);

  function abrirFormulario(tipoObjeto) {
    setTipo(tipoObjeto);
    setNome('');
    setDescricao('');
    setLocal('');
    setObjetoEditando(null);
    setTela('formulario');
  }

  async function carregarObjetos() {
    const lista = await buscarObjetos();
    setObjetos(lista);
  }

  const objetosFiltrados = objetos.filter((objeto) => {
    const correspondePesquisa =
      (objeto.nome || '').toLowerCase().includes(pesquisa.toLowerCase()) ||
      (objeto.descricao || '').toLowerCase().includes(pesquisa.toLowerCase());

    const correspondeFiltro =
      filtro === 'todos' || objeto.tipo === filtro;

    return correspondePesquisa && correspondeFiltro;
  });

  function abrirDetalhes(objeto) {
    setObjetoSelecionado(objeto);
    setTela('detalhes');
  }

  function abrirEdicao(objeto) {
    setObjetoEditando(objeto);
    setTipo(objeto.tipo);
    setNome(objeto.nome);
    setDescricao(objeto.descricao);
    setLocal(objeto.local);
    setTela('formulario');
  }

  async function confirmarExclusao() {
    Alert.alert(
      'Excluir objeto',
      'Tem certeza que deseja excluir este objeto?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            const sucesso = await excluirObjeto(objetoSelecionado.id);

            if (sucesso) {
              Alert.alert('Sucesso!', 'Objeto excluído!');
              await carregarObjetos();
              setObjetoSelecionado(null);
              setTela('inicio');
            } else {
              Alert.alert('Erro', 'Não foi possível excluir o objeto.');
            }
          },
        },
      ]
    );
  }

  async function salvarObjeto() {
    if (!nome || !descricao || !local) {
      Alert.alert('Atenção', 'Preencha todos os campos!');
      return;
    }

    let sucesso;

    if (objetoEditando) {
      sucesso = await editarObjeto(objetoEditando.id, {
        tipo,
        nome,
        descricao,
        local,
      });
    } else {
      sucesso = await cadastrarObjeto({
        tipo,
        nome,
        descricao,
        local,
      });
    }

    if (sucesso) {
      Alert.alert(
        'Sucesso!',
        objetoEditando
          ? 'Objeto atualizado!'
          : 'Objeto cadastrado!'
      );

      await carregarObjetos();

      setNome('');
      setDescricao('');
      setLocal('');
      setObjetoEditando(null);
      setTela('inicio');
    } else {
      Alert.alert('Erro', 'Não foi possível salvar o objeto.');
    }
  }

  async function autenticarUsuario() {
    if (!email || !senha) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha!');
      return;
    }

    const sucesso = modoCadastro
      ? await cadastrarUsuario(email.trim(), senha)
      : await entrarUsuario(email.trim(), senha);

    if (sucesso) {
      setEmail('');
      setSenha('');
    } else {
      Alert.alert(
        'Erro',
        'Não foi possível acessar a conta. Verifique os dados.'
      );
    }
  }

  async function sairDaConta() {
    await sairUsuario();
  }

  return (
    <ScrollView style={styles.container}>
      <StatusBar style="dark" />

      {!usuario ? (
        <>
          <Text style={styles.titulo}>
            Achados e Perdidos
          </Text>

          <Text style={styles.subtitulo}>
            {modoCadastro ? 'Crie sua conta' : 'Entre na sua conta'}
          </Text>

          <TextInput
            style={styles.campo}
            placeholder="Seu e-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.campo}
            placeholder="Sua senha"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />

          <Pressable
            style={styles.card}
            onPress={autenticarUsuario}
          >
            <Text style={styles.cardTitulo}>
              {modoCadastro ? 'Criar conta' : 'Entrar'}
            </Text>
          </Pressable>

          <Pressable
            style={styles.card}
            onPress={() => setModoCadastro(!modoCadastro)}
          >
            <Text style={styles.cardTexto}>
              {modoCadastro
                ? 'Já tenho uma conta. Entrar'
                : 'Não tenho conta. Criar uma'}
            </Text>
          </Pressable>
        </>
      ) : tela === 'inicio' ? (
        <>
          <Text style={styles.titulo}>
            Achados e Perdidos
          </Text>

          <Text style={styles.subtitulo}>
            Encontre o que você procura!
          </Text>

          <Pressable
            style={styles.card}
            onPress={sairDaConta}
          >
            <Text style={styles.cardTexto}>
              Sair da conta
            </Text>
          </Pressable>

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

          <TextInput
            style={styles.campo}
            placeholder="Pesquisar objetos..."
            value={pesquisa}
            onChangeText={setPesquisa}
          />

          <View style={styles.opcoes}>
            <Pressable
              style={styles.card}
              onPress={() => setFiltro('todos')}
            >
              <Text style={styles.cardTitulo}>
                {filtro === 'todos' ? '✓ Todos' : 'Todos'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => setFiltro('perdido')}
            >
              <Text style={styles.cardTitulo}>
                {filtro === 'perdido' ? '✓ Perdidos' : 'Perdidos'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.card}
              onPress={() => setFiltro('encontrado')}
            >
              <Text style={styles.cardTitulo}>
                {filtro === 'encontrado' ? '✓ Encontrados' : 'Encontrados'}
              </Text>
            </Pressable>
          </View>

          <Text style={styles.secao}>
            Objetos recentes
          </Text>

          {objetosFiltrados.length === 0 ? (
            <Text style={styles.vazio}>
              {objetos.length === 0
                ? 'Nenhum objeto publicado ainda.'
                : 'Nenhum objeto encontrado na pesquisa.'}
            </Text>
          ) : (
            objetosFiltrados.map((objeto) => (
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
            {objetoEditando
              ? 'Editar objeto'
              : tipo === 'perdido'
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
              {objetoEditando ? 'Salvar alterações' : 'Cadastrar objeto'}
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

              <Pressable
                style={styles.card}
                onPress={() => abrirEdicao(objetoSelecionado)}
              >
                <Text style={styles.cardTitulo}>
                  Editar objeto
                </Text>
              </Pressable>

              <Pressable
                style={styles.card}
                onPress={confirmarExclusao}
              >
                <Text style={styles.cardTitulo}>
                  Excluir objeto
                </Text>
              </Pressable>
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
    </ScrollView>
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
