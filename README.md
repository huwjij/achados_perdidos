# 🐈 Achados e Perdidos

Aplicativo mobile desenvolvido para facilitar a divulgação e a localização de objetos perdidos e encontrados, ajudando pessoas a recuperarem seus pertences.

## Objetivo:

Conectar pessoas que perderam objetos com pessoas que encontraram itens, tornando mais fácil a comunicação e a recuperação desses pertences.

## Tecnologias utilizadas:

- React Native
- Expo
- JavaScript
- Firebase Authentication
- Cloud Firestore
- AsyncStorage

## Funcionalidades:

- Cadastro de usuários.
- Login e logout.
- Autenticação com Firebase.
- Cadastro de objetos perdidos.
- Cadastro de objetos encontrados.
- Listagem de objetos publicados.
- Pesquisa por nome e descrição.
- Filtros por categoria.
- Visualização dos detalhes dos objetos.
- Edição de publicações.
- Exclusão de publicações.

## Como executar o projeto

### 1. Clonar o repositório

```bash
git clone https://github.com/huwjij/achados_perdidos.git
```

### 2. Entrar na pasta

```bash
cd achados_perdidos
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar o Firebase

Crie um arquivo `.env` na raiz do projeto e configure suas credenciais:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
```

### 5. Iniciar o aplicativo

```bash
npx expo start --tunnel
```

## Firebase

O projeto utiliza Firebase Authentication para gerenciamento de usuários e Cloud Firestore para armazenamento dos objetos cadastrados.

## Desenvolvedores

- **Ivyna C. Gomes Carvalho**
- **Luccas Rafael Pereira de Araujo**

## 📌 Observações

- O arquivo `.env` contém informações privadas e não deve ser enviado ao GitHub.
- O arquivo `.env.example` deve ser utilizado como modelo para configurar as variáveis de ambiente.
- A pasta `.expo` é específica do ambiente local e não precisa ser compartilhada.

---

Projeto acadêmico — Achados e Perdidos.