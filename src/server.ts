import 'dotenv/config';
import app from './app';
import { prepararBanco } from './database/esquema';

const PORT = process.env.PORT || 3001;

prepararBanco()
  .then(() => {
    const avisar = () => console.log(`Servidor rodando em http://localhost:${PORT}`);
    // Em desenvolvimento há Admin sem senha: só este computador pode chamar a API.
    if (process.env.MODO_DESENVOLVIMENTO === 'true') app.listen(Number(PORT), 'localhost', avisar);
    else app.listen(PORT, avisar);
  })
  .catch((erro) => {
    console.error('Não foi possível preparar o banco de dados:', erro.message);
    process.exit(1);
  });
