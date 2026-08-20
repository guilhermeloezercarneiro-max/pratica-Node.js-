const express = require('express');
const fs = require('fs');
const app = express();
const ARQUIVO = 'dados.json';
const PORT = process.env.PORT || 3000;
const HOST = '0.0.0.0';

app.use(express.json());
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }

    next();
});

function lerDados() {
    return JSON.parse(fs.readFileSync(ARQUIVO, 'utf-8'));
}

function salvarDados(itens) {
    fs.writeFileSync(ARQUIVO, JSON.stringify(itens, null, 2));
}

app.get('/itens', (req, res) => {
    res.json(lerDados());
});

app.get('/itens/:id', (req, res) => {
    const id = Number(req.params.id);
    const itens = lerDados();
    const item = itens.find(i => i.id === id);

    if (!item) {
        return res.status(404).json({ erro: 'Item não encontrado' });
    }

    res.json(item);
});

app.post('/itens', (req, res) => {
    const itens = lerDados();
    const novo = { id: Date.now(), ...req.body };
    itens.push(novo);
    salvarDados(itens);
    res.status(201).json(novo);
});

app.put('/itens/:id', (req, res) => {
    const id = Number(req.params.id);
    const itens = lerDados();
    const index = itens.findIndex(i => i.id === id);

    if (index === -1) {
        return res.status(404).json({ erro: 'Item não encontrado' });
    }

    itens[index] = { id, ...req.body };
    salvarDados(itens);

    res.json(itens[index]);
});

app.delete('/itens/:id', (req, res) => {
    const id = Number(req.params.id);
    const itens = lerDados();
    const itemExistente = itens.find(i => i.id === id);

    if (!itemExistente) {
        return res.status(404).json({ erro: 'Item não encontrado' });
    }

    const itensFiltrados = itens.filter(i => i.id !== id);
    salvarDados(itensFiltrados);

    res.json({ mensagem: 'Item removido com sucesso' });
});

app.get('/', (req, res) => {
    res.json({ message: 'Bem-vindo à API de itens!' });
});

app.listen(PORT, HOST, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log(`Acesso pela rede: http://${HOST}:${PORT}`);
});