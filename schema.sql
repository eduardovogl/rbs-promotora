-- =============================================
-- RBS VENDAS — Schema do banco de dados
-- Rodar no Supabase SQL Editor
-- =============================================

-- 1. Combos produto×banco (CLT C6, FGTS UY3, etc.)
CREATE TABLE product_combos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product TEXT NOT NULL CHECK (product IN ('CLT', 'FGTS')),
  bank TEXT NOT NULL,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Vendedores
CREATE TABLE sellers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  products TEXT[] NOT NULL DEFAULT '{}',
  is_auto BOOLEAN DEFAULT false,
  active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Produção diária (por vendedor × combo)
CREATE TABLE daily_production (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  combo_id UUID NOT NULL REFERENCES product_combos(id) ON DELETE CASCADE,
  contracts INTEGER DEFAULT 0,
  volume NUMERIC(12,2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(date, seller_id, combo_id)
);

-- 4. Tráfego diário (por produto)
CREATE TABLE daily_traffic (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  product TEXT NOT NULL CHECK (product IN ('CLT', 'FGTS')),
  amount NUMERIC(12,2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(date, product)
);

-- 5. Disparos diários (por produto ou total)
CREATE TABLE daily_dispatches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  product TEXT CHECK (product IN ('CLT', 'FGTS')),
  quantity INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  
);

-- 6. Observações diárias
CREATE TABLE daily_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  note TEXT,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 7. Configuração mensal
CREATE TABLE monthly_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month TEXT NOT NULL UNIQUE,
  revenue_goal NUMERIC(12,2) DEFAULT 0,
  contracts_goal INTEGER DEFAULT 0,
  dispatch_cost NUMERIC(8,4) DEFAULT 0.15,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Dias úteis (por mês, cada dia útil é uma linha)
CREATE TABLE business_days (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  is_business_day BOOLEAN DEFAULT true
);

-- 9. Metas por vendedor por mês
CREATE TABLE seller_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  month TEXT NOT NULL,
  seller_id UUID NOT NULL REFERENCES sellers(id) ON DELETE CASCADE,
  contracts_goal INTEGER DEFAULT 0,
  volume_goal NUMERIC(12,2) DEFAULT 0,
  UNIQUE(month, seller_id)
);

-- =============================================
-- INDEXES para performance
-- =============================================
CREATE INDEX idx_daily_production_date ON daily_production(date);
CREATE INDEX idx_daily_production_seller ON daily_production(seller_id);
CREATE INDEX idx_daily_production_combo ON daily_production(combo_id);
CREATE INDEX idx_daily_traffic_date ON daily_traffic(date);
CREATE INDEX idx_daily_dispatches_date ON daily_dispatches(date);
CREATE INDEX idx_business_days_date ON business_days(date);

-- =============================================
-- ROW LEVEL SECURITY (acesso público por enquanto)
-- =============================================
ALTER TABLE product_combos ENABLE ROW LEVEL SECURITY;
ALTER TABLE sellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_production ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_traffic ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_dispatches ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE monthly_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE seller_goals ENABLE ROW LEVEL SECURITY;

-- Políticas permissivas (qualquer um com a anon key acessa)
-- Depois pode restringir com auth quando quiser login
CREATE POLICY "public_all" ON product_combos FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON sellers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON daily_production FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON daily_traffic FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON daily_dispatches FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON daily_notes FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON monthly_config FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON business_days FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "public_all" ON seller_goals FOR ALL USING (true) WITH CHECK (true);

-- =============================================
-- DADOS INICIAIS
-- =============================================

-- Combos produto×banco ativos na RBS
INSERT INTO product_combos (product, bank, sort_order) VALUES
  ('CLT', 'C6', 1),
  ('CLT', 'Prata', 2),
  ('CLT', 'UY3', 3),
  ('FGTS', 'UY3', 4),
  ('FGTS', 'J17', 5);

-- Vendedores atuais
INSERT INTO sellers (name, products, is_auto, sort_order) VALUES
  ('Cristiane', '{CLT,FGTS}', false, 1),
  ('Tamires', '{CLT,FGTS}', false, 2),
  ('Murillo', '{CLT,FGTS}', false, 3),
  ('Mikael', '{CLT,FGTS}', false, 4),
  ('Yasmyn', '{CLT,FGTS}', false, 5),
  ('Jéssica', '{CLT,FGTS}', false, 6),
  ('Autocontratação', '{CLT,FGTS}', true, 99);

-- Dias úteis de abril 2026 (seg-sex, sem feriados)
INSERT INTO business_days (date, is_business_day)
SELECT d::date, EXTRACT(DOW FROM d) NOT IN (0, 6)
FROM generate_series('2026-04-01'::date, '2026-04-30'::date, '1 day'::interval) d;

-- Tirar feriado: Tiradentes 21/04 (terça)
UPDATE business_days SET is_business_day = false WHERE date = '2026-04-21';

-- Dias úteis de maio 2026
INSERT INTO business_days (date, is_business_day)
SELECT d::date, EXTRACT(DOW FROM d) NOT IN (0, 6)
FROM generate_series('2026-05-01'::date, '2026-05-31'::date, '1 day'::interval) d;

-- Tirar feriado: Dia do Trabalho 01/05 (sexta)
UPDATE business_days SET is_business_day = false WHERE date = '2026-05-01';

-- Config abril 2026 (placeholder — Eduardo ajusta)
INSERT INTO monthly_config (month, revenue_goal, contracts_goal, dispatch_cost)
VALUES ('2026-04', 200000, 300, 0.15);

-- Fix: unique index for dispatches (NULL product = total)
CREATE UNIQUE INDEX idx_daily_dispatches_uniq ON daily_dispatches(date, COALESCE(product, '__TOTAL__'));
