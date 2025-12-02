const express = require('express');
const { Paciente, sequelize } = require('./models');
const jwt = require('jsonwebtoken');
const app = express();
app.use(express.json());

const SECRET = 'clinica_secret'; // Segredo para JWT

// Rota de boas-vindas
app.get('/', (req, res) => {
  res.json({ mensagem: 'Bem-vindo à API da Clínica!' });
});

// Cadastro de paciente
app.post('/pacientes', async (req, res) => {
  try {
    const { nome, idade, sexo, usuario, senha } = req.body;
    const paciente = await Paciente.create({ nome, idade, sexo, usuario, senha });
    res.status(201).json(paciente);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { usuario, senha } = req.body;
  const paciente = await Paciente.findOne({ where: { usuario } });
  if (!paciente || paciente.senha !== senha) {
    return res.status(401).json({ erro: 'Credenciais inválidas' });
  }
  const token = jwt.sign({ id: paciente.id, usuario: paciente.usuario }, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Middleware de verificação JWT
function verificaJWT(req, res, next) {
  const auth = req.headers['authorization'];
  if (!auth) return res.status(401).json({ erro: 'Token não fornecido' });
  const token = auth.split(' ')[1];
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ erro: 'Token inválido' });
    req.user = decoded;
    next();
  });
}

// Rotas privadas
app.get('/pacientes', verificaJWT, async (req, res) => {
  const pacientes = await Paciente.findAll();
  res.json(pacientes);
});

app.get('/pacientes/:id', verificaJWT, async (req, res) => {
  const paciente = await Paciente.findByPk(req.params.id);
  if (!paciente) return res.status(404).json({ erro: 'Paciente não encontrado' });
  res.json(paciente);
});

app.put('/pacientes/:id', verificaJWT, async (req, res) => {
  const paciente = await Paciente.findByPk(req.params.id);
  if (!paciente) return res.status(404).json({ erro: 'Paciente não encontrado' });
  await paciente.update(req.body);
  res.json(paciente);
});

app.delete('/pacientes/:id', verificaJWT, async (req, res) => {
  const paciente = await Paciente.findByPk(req.params.id);
  if (!paciente) return res.status(404).json({ erro: 'Paciente não encontrado' });
  await paciente.destroy();
  res.json({ mensagem: 'Paciente removido com sucesso' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  await sequelize.authenticate();
  console.log(`Servidor rodando na porta ${PORT}`);
});
