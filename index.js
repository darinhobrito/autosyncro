const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
app.use(cors());
app.use(express.json());

// Conexão com PostgreSQL
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'autosyncro',
  password: 'minhasenha123',
  port: 5432,
});

// Endpoint GET /motores
app.get('/motores', async (req, res) => {
  const { marca, modelo, ano } = req.query;

  try {
    const resultado = await pool.query(`
      SELECT * FROM syncro_detalhado
      WHERE marca = $1 AND modelo = $2 AND ano = $3
    `, [marca, modelo, parseInt(ano)]);

    if (resultado.rows.length === 0) {
      return res.status(404).json({ mensagem: 'Motor não encontrado' });
    }

    res.json(resultado.rows[0]);
  } catch (erro) {
    console.error(erro);
    res.status(500).json({ erro: 'Erro ao buscar motor' });
  }
});
app.use(express.json()); // já deve estar no topo do arquivo

app.post('/motores', async (req, res) => {
  const {
    marca,
    modelo,
    ano,
    tipo_motor,
    cilindrada_cm3,
    ciclo,
    sincronismo,
    posição_marcação,
    torque_aperto,
    ferramentas_necessarias,
    imagem_url,
    observacoes
  } = req.body;

  try {
    const resultado = await pool.query(`
      INSERT INTO motores_syncro (
        marca, modelo, ano, tipo_motor, cilindrada_cm3, ciclo, sincronismo,
        posição_marcação, torque_aperto, ferramentas_necessarias, imagem_url, observacoes
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *
    `, [
      marca, modelo, parseInt(ano), tipo_motor, cilindrada_cm3, ciclo, sincronismo,
      posição_marcação, torque_aperto, ferramentas_necessarias, imagem_url, observacoes
    ]);

    res.status(201).json(resultado.rows[0]);
  } catch (erro) {
    console.error('Erro ao inserir motor:', erro);
    res.status(500).json({ erro: 'Erro ao inserir motor' });
  }
});
app.get('/motores/todos', async (req, res) => {
  try {
    const resultado = await pool.query('SELECT * FROM syncro_detalhado ORDER BY marca, modelo, ano');
    res.json(resultado.rows);
  } catch (erro) {
    console.error('Erro ao listar motores:', erro);
    res.status(500).json({ erro: 'Erro ao listar motores' });
  }
});

// Iniciar servidor
app.listen(3000, () => {
  console.log('AutoSyncro API rodando na porta 3000');
});
