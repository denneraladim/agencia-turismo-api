import 'dotenv/config';
import app from './app';
import { prepararBanco } from './database/esquema';

const PORT = process.env.PORT || 3001;

prepararBanco()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor rodando em http://localhost:${PORT}`);
    });
  })
  .catch((erro) => {
    console.error('Não foi possível preparar o banco de dados:', erro.message);
    process.exit(1);
  });
