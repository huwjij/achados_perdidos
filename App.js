
import { useState, useEffect } from 'react';

import {
  cadastrarUsuario,
  entrarUsuario,
  sairUsuario,
} from './src/services/authService';

import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from './src/services/firebaseConfig';

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';

import { StatusBar } from 'expo-status-bar';

import {
  StyleSheet,
  Text,
  View,
  Pressable,
  TextInput,
  Alert,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import {
  cadastrarObjeto,
  buscarObjetos,
  editarObjeto,
  excluirObjeto,
  concluirObjeto,
} from './src/services/objetoService';

export default function App() {
  const [tela, setTela] = useState('inicio');

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nomePerfil, setNomePerfil] = useState('');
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
    const verificarUsuario = onAuthStateChanged(auth, async (usuarioAtual) => {
      setUsuario(usuarioAtual);

      if (usuarioAtual) {
        setTela('inicio');

        try {
          const referencia = doc(db, 'usuarios', usuarioAtual.uid);
          const resultado = await getDoc(referencia);

          if (resultado.exists()) {
            setNomePerfil(resultado.data().nome || '');
          } else {
            setNomePerfil(usuarioAtual.email.split('@')[0]);
          }

          await carregarObjetos();
        } catch (erro) {
          console.log('Erro ao carregar perfil:', erro);
        }
      } else {
        setNomePerfil('');
        setObjetos([]);
      }
    });

    return verificarUsuario;
  }, []);

  async function carregarObjetos() {
    const lista = await buscarObjetos();
    setObjetos(lista);
  }

  function abrirFormulario(tipoObjeto) {
    setTipo(tipoObjeto);
    setNome('');
    setDescricao('');
    setLocal('');
    setObjetoEditando(null);
    setTela('formulario');
  }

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

  async function salvarObjeto() {
    if (!nome.trim() || !descricao.trim() || !local.trim()) {
      Alert.alert('Atenção', 'Preencha todos os campos!');
      return;
    }

    if (!usuario) {
      Alert.alert('Erro', 'Você precisa estar conectado.');
      return;
    }

    let sucesso;

    if (objetoEditando) {
      sucesso = await editarObjeto(objetoEditando.id, {
        tipo,
        nome: nome.trim(),
        descricao: descricao.trim(),
        local: local.trim(),
      });
    } else {
      sucesso = await cadastrarObjeto({
        tipo,
        nome: nome.trim(),
        descricao: descricao.trim(),
        local: local.trim(),
        usuarioId: usuario.uid,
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

  async function confirmarExclusao() {
    if (!objetoSelecionado || objetoSelecionado.usuarioId !== usuario?.uid) {
      Alert.alert(
        'Atenção',
        'Você só pode excluir suas próprias publicações.'
      );
      return;
    }

    Alert.alert(
      'Excluir objeto',
      'Tem certeza que deseja excluir esta publicação?',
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
              Alert.alert('Sucesso!', 'Publicação excluída.');
              await carregarObjetos();
              setObjetoSelecionado(null);
              setTela('inicio');
            } else {
              Alert.alert('Erro', 'Não foi possível excluir.');
            }
          },
        },
      ]
    );
  }

  async function marcarComoResolvido() {
    if (!objetoSelecionado || objetoSelecionado.usuarioId !== usuario?.uid) {
      Alert.alert(
        'Atenção',
        'Você só pode alterar suas próprias publicações.'
      );
      return;
    }

    const sucesso = await concluirObjeto(objetoSelecionado.id);

    if (sucesso) {
      Alert.alert('Sucesso!', 'Objeto marcado como resolvido.');
      await carregarObjetos();

      setObjetoSelecionado({
        ...objetoSelecionado,
        status: 'resolvido',
      });
    } else {
      Alert.alert('Erro', 'Não foi possível atualizar o objeto.');
    }
  }

  async function autenticarUsuario() {
    if (!email.trim() || !senha) {
      Alert.alert('Atenção', 'Preencha o e-mail e a senha!');
      return;
    }

    if (modoCadastro && !nomePerfil.trim()) {
      Alert.alert('Atenção', 'Digite seu nome para criar a conta.');
      return;
    }

    const sucesso = modoCadastro
      ? await cadastrarUsuario(email.trim(), senha)
      : await entrarUsuario(email.trim(), senha);

    if (sucesso) {
      if (modoCadastro && auth.currentUser) {
        try {
          await setDoc(doc(db, 'usuarios', auth.currentUser.uid), {
            nome: nomePerfil.trim(),
            email: email.trim(),
            criadoEm: serverTimestamp(),
          });
        } catch (erro) {
          console.log('Erro ao salvar perfil:', erro);
        }
      }

      setEmail('');
      setSenha('');
    } else {
      Alert.alert(
        'Erro',
        'Não foi possível acessar a conta. Verifique os dados.'
      );
    }
  }

  async function salvarPerfil() {
    if (!nomePerfil.trim()) {
      Alert.alert('Atenção', 'Digite seu nome.');
      return;
    }

    try {
      await setDoc(
        doc(db, 'usuarios', usuario.uid),
        {
          nome: nomePerfil.trim(),
          email: usuario.email,
        },
        { merge: true }
      );

      Alert.alert('Sucesso!', 'Perfil atualizado!');
      setTela('inicio');
    } catch (erro) {
      console.log('Erro ao atualizar perfil:', erro);
      Alert.alert('Erro', 'Não foi possível atualizar seu perfil.');
    }
  }

  async function sairDaConta() {
    await sairUsuario();
    setTela('inicio');
  }

  const objetosFiltrados = objetos.filter((objeto) => {
    const correspondePesquisa =
      (objeto.nome || '').toLowerCase().includes(pesquisa.toLowerCase()) ||
      (objeto.descricao || '').toLowerCase().includes(pesquisa.toLowerCase());

    const correspondeFiltro =
      filtro === 'todos' || objeto.tipo === filtro;

    return correspondePesquisa && correspondeFiltro;
  });

  const meusObjetos = objetos.filter(
    (objeto) => objeto.usuarioId === usuario?.uid
  );

  function renderizarObjeto(objeto) {
    return (
      <Pressable
        key={objeto.id}
        style={styles.cardObjeto}
        onPress={() => abrirDetalhes(objeto)}
      >
        <View style={styles.linha}>
          <Text style={styles.cardTitulo}>{objeto.nome}</Text>

          <Text
            style={[
              styles.status,
              objeto.status === 'resolvido'
                ? styles.statusResolvido
                : styles.statusAtivo,
            ]}
          >
            {objeto.status === 'resolvido' ? 'Resolvido' : 'Ativo'}
          </Text>
        </View>

        <Text style={styles.cardTexto}>
          {objeto.tipo === 'perdido'
            ? 'Objeto perdido'
            : 'Objeto encontrado'}
        </Text>

        <Text style={styles.cardTexto}>
          {objeto.descricao}
        </Text>

        <Text style={styles.localTexto}>
          Local: {objeto.local}
        </Text>
      </Pressable>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />

      {!usuario ? (
        <ScrollView contentContainerStyle={styles.conteudoLogin}>
          <Image
            source={require('./assets/logo-achados.png')}
            style={styles.logoLogin}
            resizeMode="contain"
            accessibilityLabel="Logo Achados e Perdidos"
          />

          <Text style={styles.subtitulo}>
            {modoCadastro ? 'Crie sua conta' : 'Entre na sua conta'}
          </Text>

          {modoCadastro && (
            <TextInput
              style={styles.campo}
              placeholder="Seu nome"
              placeholderTextColor="#999"
              value={nomePerfil}
              onChangeText={setNomePerfil}
            />
          )}

          <TextInput
            style={styles.campo}
            placeholder="Seu e-mail"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.campo}
            placeholder="Sua senha"
            placeholderTextColor="#999"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry
          />

          <Pressable
            style={styles.botaoPrincipal}
            onPress={autenticarUsuario}
          >
            <Text style={styles.textoBotao}>
              {modoCadastro ? 'Criar conta' : 'Entrar'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setModoCadastro(!modoCadastro)}
            style={styles.botaoTexto}
          >
            <Text style={styles.textoLink}>
              {modoCadastro
                ? 'Já tenho uma conta. Entrar'
                : 'Não tenho conta. Criar uma'}
            </Text>
          </Pressable>
        </ScrollView>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.conteudo}>
            <View style={styles.cabecalho}>
              <View style={styles.marcaCabecalho}>
                <Image
                  source={require('./assets/logo-achados.png')}
                  style={styles.logoCabecalho}
                  resizeMode="contain"
                  accessibilityLabel="Logo Achados e Perdidos"
                />

                <View style={styles.textoCabecalho}>
                  <Text style={styles.logoPequeno}>
                    Achados & Perdidos
                  </Text>

                  <Text style={styles.saudar}>
                    Olá, {nomePerfil || usuario.email}!
                  </Text>
                </View>
              </View>

              <Pressable
                style={styles.botaoPerfil}
                onPress={() => setTela('perfil')}
              >
                <Text style={styles.iconePerfil}>●</Text>
              </Pressable>
            </View>

            {tela === 'inicio' && (
              <>
                <Text style={styles.titulo}>
                  O que você procura?
                </Text>

                <Text style={styles.subtitulo}>
                  Vamos ajudar você a encontrar.
                </Text>

                <View style={styles.opcoes}>
                  <Pressable
                    style={styles.cardAcao}
                    onPress={() => abrirFormulario('perdido')}
                  >
                    <Text style={styles.emoji}>💔</Text>
                    <Text style={styles.cardTitulo}>
                      Perdi um objeto
                    </Text>
                    <Text style={styles.cardTexto}>
                      Publique o que você está procurando.
                    </Text>
                  </Pressable>

                  <Pressable
                    style={styles.cardAcao}
                    onPress={() => abrirFormulario('encontrado')}
                  >
                    <Text style={styles.emoji}>☝</Text>
                    <Text style={styles.cardTitulo}>
                      Encontrei um objeto
                    </Text>
                    <Text style={styles.cardTexto}>
                      Ajude alguém a recuperar seu pertence.
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.secao}>Publicações</Text>

                <TextInput
                  style={styles.campo}
                  placeholder="Pesquisar objetos..."
                  placeholderTextColor="#999"
                  value={pesquisa}
                  onChangeText={setPesquisa}
                />

                <View style={styles.filtros}>
                  {[
                    ['todos', 'Todos'],
                    ['perdido', 'Perdidos'],
                    ['encontrado', 'Encontrados'],
                  ].map(([valor, texto]) => (
                    <Pressable
                      key={valor}
                      style={[
                        styles.filtro,
                        filtro === valor && styles.filtroAtivo,
                      ]}
                      onPress={() => setFiltro(valor)}
                    >
                      <Text
                        style={[
                          styles.textoFiltro,
                          filtro === valor && styles.textoFiltroAtivo,
                        ]}
                      >
                        {texto}
                      </Text>
                    </Pressable>
                  ))}
                </View>

                {objetosFiltrados.length === 0 ? (
                  <Text style={styles.vazio}>
                    Nenhum objeto encontrado.
                  </Text>
                ) : (
                  objetosFiltrados.map(renderizarObjeto)
                )}
              </>
            )}

            {tela === 'formulario' && (
              <>
                <Text style={styles.titulo}>
                  {objetoEditando
                    ? 'Editar publicação'
                    : tipo === 'perdido'
                      ? 'Objeto perdido'
                      : 'Objeto encontrado'}
                </Text>

                <Text style={styles.subtitulo}>
                  Preencha as informações abaixo.
                </Text>

                <Text style={styles.label}>Nome do objeto</Text>

                <TextInput
                  style={styles.campo}
                  placeholder="Ex.: Mochila preta"
                  placeholderTextColor="#999"
                  value={nome}
                  onChangeText={setNome}
                />

                <Text style={styles.label}>Descrição</Text>

                <TextInput
                  style={styles.campoDescricao}
                  placeholder="Descreva o objeto..."
                  placeholderTextColor="#999"
                  value={descricao}
                  onChangeText={setDescricao}
                  multiline
                />

                <Text style={styles.label}>Local</Text>

                <TextInput
                  style={styles.campo}
                  placeholder="Onde perdeu ou encontrou?"
                  placeholderTextColor="#999"
                  value={local}
                  onChangeText={setLocal}
                />

                <Pressable
                  style={styles.botaoPrincipal}
                  onPress={salvarObjeto}
                >
                  <Text style={styles.textoBotao}>
                    {objetoEditando
                      ? 'Salvar alterações'
                      : 'Publicar objeto'}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.botaoVoltar}
                  onPress={() => setTela('inicio')}
                >
                  <Text style={styles.textoVoltar}>Cancelar</Text>
                </Pressable>
              </>
            )}

            {tela === 'detalhes' && objetoSelecionado && (
              <>
                <Text style={styles.titulo}>Detalhes</Text>

                <View style={styles.cardDetalhes}>
                  <Text style={styles.cardTituloGrande}>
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

                  <Text style={styles.cardTexto}>
                    Situação:{' '}
                    {objetoSelecionado.status === 'resolvido'
                      ? 'Resolvido'
                      : 'Ativo'}
                  </Text>
                </View>

                {objetoSelecionado.usuarioId === usuario.uid && (
                  <>
                    <Pressable
                      style={styles.botaoPrincipal}
                      onPress={() => abrirEdicao(objetoSelecionado)}
                    >
                      <Text style={styles.textoBotao}>
                        Editar publicação
                      </Text>
                    </Pressable>

                    {objetoSelecionado.status !== 'resolvido' && (
                      <Pressable
                        style={styles.botaoSecundario}
                        onPress={marcarComoResolvido}
                      >
                        <Text style={styles.textoBotao}>
                          Marcar como resolvido
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      style={styles.botaoExcluir}
                      onPress={confirmarExclusao}
                    >
                      <Text style={styles.textoBotao}>
                        Excluir publicação
                      </Text>
                    </Pressable>
                  </>
                )}

                <Pressable
                  style={styles.botaoVoltar}
                  onPress={() => setTela('inicio')}
                >
                  <Text style={styles.textoVoltar}>Voltar</Text>
                </Pressable>
              </>
            )}

            {tela === 'perfil' && (
              <>
                <Text style={styles.titulo}>Meu perfil</Text>

                <View style={styles.cardDetalhes}>
                  <Text style={styles.label}>Nome</Text>

                  <TextInput
                    style={styles.campo}
                    value={nomePerfil}
                    onChangeText={setNomePerfil}
                    placeholder="Seu nome"
                    placeholderTextColor="#999"
                  />

                  <Text style={styles.label}>E-mail</Text>

                  <Text style={styles.emailPerfil}>
                    {usuario.email}
                  </Text>

                  <Pressable
                    style={styles.botaoPrincipal}
                    onPress={salvarPerfil}
                  >
                    <Text style={styles.textoBotao}>
                      Salvar perfil
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.secao}>
                  Minhas publicações ({meusObjetos.length})
                </Text>

                {meusObjetos.length === 0 ? (
                  <Text style={styles.vazio}>
                    Você ainda não publicou nenhum objeto.
                  </Text>
                ) : (
                  meusObjetos.map(renderizarObjeto)
                )}

                <Pressable
                  style={styles.botaoExcluir}
                  onPress={sairDaConta}
                >
                  <Text style={styles.textoBotao}>
                    Sair da conta
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.botaoVoltar}
                  onPress={() => setTela('inicio')}
                >
                  <Text style={styles.textoVoltar}>
                    Voltar ao início
                  </Text>
                </Pressable>
              </>
            )}
          </ScrollView>

          <View style={styles.menuInferior}>
            <Pressable
              style={styles.itemMenu}
              onPress={() => setTela('inicio')}
            >
              <Text style={styles.iconeMenu}>⌂</Text>
              <Text style={styles.textoMenu}>Início</Text>
            </Pressable>

            <Pressable
              style={styles.itemMenu}
              onPress={() => setTela('perfil')}
            >
              <Text style={styles.iconeMenu}>●</Text>
              <Text style={styles.textoMenu}>Perfil</Text>
            </Pressable>
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F4FC',
  },

  conteudo: {
    padding: 22,
    paddingTop: 65,
    paddingBottom: 35,
  },

  conteudoLogin: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 25,
  },

  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 35,
  },

  logoLogin: {
    width: 270,
    height: 270,
    alignSelf: 'center',
    marginBottom: 12,
  },

  marcaCabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },

  logoCabecalho: {
    width: 76,
    height: 76,
  },

  textoCabecalho: {
    flex: 1,
  },

  logoPequeno: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#59358C',
  },

  saudar: {
    fontSize: 14,
    color: '#777',
    marginTop: 5,
  },

  botaoPerfil: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#E9DDF8',
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconePerfil: {
    color: '#59358C',
    fontSize: 23,
  },

  titulo: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#35234B',
    marginBottom: 5,
  },

  subtitulo: {
    fontSize: 15,
    color: '#777',
    marginBottom: 22,
  },

  opcoes: {
    marginTop: 20,
    marginBottom: 20,
  },

  cardAcao: {
    backgroundColor: '#E9DDF8',
    padding: 20,
    borderRadius: 16,
    marginBottom: 13,
  },

  emoji: {
    fontSize: 25,
    marginBottom: 10,
  },

  cardTitulo: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#493064',
  },

  cardTituloGrande: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#493064',
    marginBottom: 12,
  },

  cardTexto: {
    fontSize: 14,
    color: '#777',
    marginTop: 8,
  },

  localTexto: {
    fontSize: 13,
    color: '#59358C',
    marginTop: 10,
  },

  secao: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#35234B',
    marginTop: 25,
    marginBottom: 12,
  },

  campo: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 12,
    fontSize: 15,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E5DCEF',
  },

  campoDescricao: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 12,
    fontSize: 15,
    height: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#E5DCEF',
  },

  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#493064',
    marginTop: 15,
  },

  filtros: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 15,
    marginBottom: 10,
  },

  filtro: {
    flex: 1,
    padding: 11,
    borderRadius: 20,
    backgroundColor: '#E9E3F0',
    alignItems: 'center',
  },

  filtroAtivo: {
    backgroundColor: '#59358C',
  },

  textoFiltro: {
    color: '#59358C',
    fontWeight: 'bold',
    fontSize: 12,
  },

  textoFiltroAtivo: {
    color: '#FFFFFF',
  },

  cardObjeto: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 15,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E9E1F1',
  },

  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  status: {
    fontSize: 11,
    fontWeight: 'bold',
    padding: 6,
    borderRadius: 10,
    overflow: 'hidden',
  },

  statusAtivo: {
    backgroundColor: '#E9DDF8',
    color: '#59358C',
  },

  statusResolvido: {
    backgroundColor: '#DDEFE1',
    color: '#317344',
  },

  vazio: {
    color: '#888',
    marginTop: 15,
    fontSize: 14,
  },

  botaoPrincipal: {
    backgroundColor: '#59358C',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },

  botaoSecundario: {
    backgroundColor: '#8061A8',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  botaoExcluir: {
    backgroundColor: '#A94355',
    padding: 17,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  textoBotao: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },

  botaoTexto: {
    alignItems: 'center',
    marginTop: 20,
  },

  textoLink: {
    color: '#59358C',
    fontWeight: 'bold',
  },

  botaoVoltar: {
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },

  textoVoltar: {
    color: '#59358C',
    fontWeight: 'bold',
  },

  cardDetalhes: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginTop: 15,
    marginBottom: 15,
  },

  emailPerfil: {
    color: '#777',
    fontSize: 15,
    marginTop: 8,
  },

  menuInferior: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#E9E1F1',
  },

  itemMenu: {
    alignItems: 'center',
    flex: 1,
  },

  iconeMenu: {
    fontSize: 22,
    color: '#59358C',
  },

  textoMenu: {
    fontSize: 12,
    color: '#59358C',
    marginTop: 3,
  },
});
