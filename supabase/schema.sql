-- 五险一金计算器 - Supabase 数据库建表脚本

-- 1. 创建城市标准表 (cities)
CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  year TEXT NOT NULL,
  base_min INTEGER NOT NULL,
  base_max INTEGER NOT NULL,
  rate NUMERIC NOT NULL
);

-- 2. 创建员工工资表 (salaries)
CREATE TABLE IF NOT EXISTS salaries (
  id SERIAL PRIMARY KEY,
  employee_id TEXT NOT NULL,
  employee_name TEXT NOT NULL,
  month TEXT NOT NULL,
  salary_amount INTEGER NOT NULL
);

-- 3. 创建计算结果表 (results)
CREATE TABLE IF NOT EXISTS results (
  id SERIAL PRIMARY KEY,
  employee_name TEXT NOT NULL,
  avg_salary NUMERIC NOT NULL,
  contribution_base NUMERIC NOT NULL,
  company_fee NUMERIC NOT NULL
);

-- 插入佛山社保标准数据示例（2024年）
INSERT INTO cities (city_name, year, base_min, base_max, rate) VALUES
('佛山', '2024', 2366, 26421, 0.15);

-- 启用 RLS（行级安全策略）
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE salaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- 允许所有操作的策略（开发阶段使用）
CREATE POLICY "Allow all access to cities" ON cities FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to salaries" ON salaries FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to results" ON results FOR ALL USING (true) WITH CHECK (true);
