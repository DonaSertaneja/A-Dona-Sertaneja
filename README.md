# A Dona Sertaneja — Aplicativo Web Mobile (PWA) + Painel da Dona

Aplicativo Web Mobile instalável (**PWA**) para **A Dona Sertaneja** (*Sabor Premium, Alma Brasileira & Toque Nordestino — Praia de Pitangui*), desenhado com base na arquitetura do **Foodox Mobile UI Kit** e adaptado para a identidade **marrom escuro amadeirado + dourado**.

## Alternância de Cardápio por Fim de Semana (Feijoada ou Baião)
A loja trabalha com **Feijoada em um fim de semana** e **Baião Fabuloso Sertão em outro**. O app já vem pronto com **duas formas simples** de controlar qual cardápio aparece para os clientes:

### 1. Painel da Dona (`dona.html`) + Nuvem Gratuita (Supabase) — Recomendado
Com o Supabase gratuito conectado, a dona entra em **`dona.html`** (ou pelo link **Área da Dona** no rodapé da aba **Loja**), digita o PIN (inicial **`1234`**) e escolhe em 1 toque:
- **🍲 Só Feijoada + Extras**: mostra Individual (R$ 25), Casal (R$ 35 • 500 g arroz), Família (R$ 55) + 6 Porções Extras (Feijoada 300/500 ml, Arroz, Farofa, Couve, Vinagrete).
- **🥘 Só Baião + Extras**: mostra Individual (R$ 15), Casal (R$ 20), Família (R$ 38) + Extras de **Farofa D'água (R$ 4,00)** e **Vinagrete (R$ 4,00)**.
- **👑 Especial (Ambos)**: libera os dois cardápios juntos.
- **✅ Encomendas Abertas / ⏸️ Esgotadas**: encerra novos envios quando atingir o limite de pedidos.

#### Como ativar o Supabase gratuito (2 minutos)
1. Crie um projeto gratuito em [supabase.com](https://supabase.com) (plano **Free**).
2. Abra **SQL Editor → New query**, cole todo o conteúdo de **`supabase/schema.sql`** e clique em **Run**.
3. Vá em **Project Settings → API**, copie a **Project URL** e a chave pública (`anon` / `publishable`) e cole em **`js/cloud-config.js`**:
   ```js
   window.DONA_CLOUD_CONFIG = {
     supabaseUrl: "https://SEU-PROJETO.supabase.co",
     supabaseAnonKey: "SUA-CHAVE-PUBLICA"
   };
   ```
4. Pronto! Ao abrir `dona.html`, o selo muda para **`● Nuvem Supabase Online`** e cada troca atualiza automaticamente o celular de todos os clientes (inclusive no PWA instalado).

### 2. Links Prontos (funcionam na hora, mesmo sem Supabase)
- **Fim de Semana de Feijoada:** `index.html?cardapio=feijoada`
- **Fim de Semana de Baião:** `index.html?cardapio=baiao`
- No próprio **`dona.html`**, há botões prontos para **Copiar link** e **Divulgar no WhatsApp**.

## Pedidos & Entrega
- Envio formatado direto para o WhatsApp **`(84) 98717-6550`**.
- **Entrega fixa na Praia de Pitangui:** R$ 5,00 | **Retirada no Local:** Grátis.
- Seleção de dia (**Sábado** ou **Domingo**), faixa de horário e pagamento (**Pix**, **Cartão**, **Dinheiro**).
