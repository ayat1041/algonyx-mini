import { app } from '@/app';
import { env } from '@/config/env';

app.listen(env.PORT, () => {
  console.log(`algonyx-mini API on http://localhost:${env.PORT}/api`);
});
