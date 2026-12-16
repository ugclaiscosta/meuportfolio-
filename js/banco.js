/* Conexão com o Supabase. Estes dois dados ficam só aqui e valem para o site, o login e o admin.
   A chave abaixo é a pública: pode aparecer no site, porque quem protege os dados é a tranca (RLS) do banco.sql.
   NUNCA coloque aqui a chave secreta (secret ou service_role). */
window.BANCO_URL = 'https://cvptyiyiyipbtenemtbf.supabase.co';
window.BANCO_CHAVE = 'sb_publishable_zDf4gH91gENk2S8ZZSscng_SeCJVgSv';

/* Se o Supabase não carregar (internet ruim, por exemplo), "banco" fica vazio e cada página sabe se virar. */
window.banco = null;
try {
  if (window.supabase) window.banco = window.supabase.createClient(window.BANCO_URL, window.BANCO_CHAVE);
} catch (e) { window.banco = null; }
