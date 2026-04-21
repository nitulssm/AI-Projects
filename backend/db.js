import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'database.json');

let data = {
  users: [],
  expenses: [],
  budgets: []
};

if (fs.existsSync(dbPath)) {
  data = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
}

const saveData = () => {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
};

export default {
  users: data.users,
  expenses: data.expenses,
  budgets: data.budgets,
  save: saveData
};