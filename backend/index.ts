import 'dotenv/config';
import { createBackendApp } from './app.ts';

const PORT = Number(process.env.PORT || 5000);
const app = createBackendApp();

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Backend API] Shivam Yadav Portfolio Server listening on http://localhost:${PORT}`);
});
