// Kathelyn Gomes Batista e Karolayne Oliveira da Silva 
const express = require('express');
const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const app = express();
const PORT = process.env.PORT || 3000;
const pastaDados = path.join(__dirname, 'dados');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

app.get('/', (req, res) => res.render('index', { titulo: 'Início' }));
app.get('/sobre', (req, res) => res.render('sobre', { titulo: 'Sobre' }));
app.get('/servicos', (req, res) => res.render('servicos', { titulo: 'Serviços' }));
app.get('/contato', (req, res) => res.render('contato', { titulo: 'Contato' }));
app.get('/sucesso', (req, res) => res.render('sucesso', { titulo: 'Confirmação', salvo: false }));
app.get('/erro', (req, res) => res.render('erro', { titulo: 'Erro', mensagem: 'Nenhum erro de gravação foi informado.' }));

// Recebe os campos do formulário e grava um JSON por envio.
app.post('/salvar', (req, res) => {
  const { nome, assunto, mensagem } = req.body || {};
  const campos = [nome, assunto, mensagem];
  if (campos.some(campo => typeof campo !== 'string' || !campo.trim()) ||
      nome.length > 100 || assunto.length > 100 || mensagem.length > 2000) {
    return res.status(400).render('erro', { titulo: 'Erro', mensagem: 'Preencha todos os campos respeitando os limites indicados.' });
  }
  const dados = { nome: nome.trim(), assunto: assunto.trim(), mensagem: mensagem.trim() };
  const arquivo = path.join(pastaDados, randomUUID() + '.json');

  // Cria a pasta, se necessário, sem bloquear o servidor.
  fs.mkdir(pastaDados, { recursive: true }, (erroPasta) => {
    if (erroPasta) {
      console.error(erroPasta);
      return res.status(500).render('erro', { titulo: 'Erro', mensagem: 'Não foi possível preparar o armazenamento.' });
    }
    // Desafio: writeFile é assíncrono. Só confirma após gravar.
    fs.writeFile(arquivo, JSON.stringify(dados, null, 2), { encoding: 'utf8', flag: 'wx' }, (erro) => {
      if (erro) {
        console.error(erro);
        return res.status(500).render('erro', { titulo: 'Erro', mensagem: 'Não foi possível salvar os dados.' });
      }
      res.render('sucesso', { titulo: 'Dados salvos', salvo: true });
    });
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
