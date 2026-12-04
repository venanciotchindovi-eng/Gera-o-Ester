# Geração Ester — site público

Next.js 15 + Supabase. Os slides, a galeria, os eventos, os contactos e os números vêm da base de dados (painel admin).

## Local
    npm install
    npm run dev        # http://localhost:3000

## GitHub + Vercel
    git init && git add . && git commit -m "Site Geração Ester"
    git branch -M main
    git remote add origin https://github.com/<utilizador>/<repo>.git
    git push -u origin main
Na Vercel: Add New → Project → importar o repositório → em Environment Variables adicionar
`NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (ver `.env.example`) → Deploy.
O site actualiza o conteúdo do painel em até 60 segundos.
