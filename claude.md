# 五险一金计算器 - 项目文档

## 1. 项目目标

构建一个迷你的"五险一金"计算器 Web 应用。核心功能是根据预设的员工工资数据和城市社保标准，计算出公司为每位员工应缴纳的社保公积金费用，并将结果清晰地展示出来。

## 2. 技术栈

- **前端框架**: Next.js 14 (App Router)
- **UI/样式**: Tailwind CSS
- **数据库/后端**: Supabase
- **Excel 解析**: xlsx 库

## 3. 数据库设计 (Supabase)

### 3.1 cities 表（城市标准表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| city_name | text | 城市名 |
| year | text | 年份（YYYY） |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例（如 0.15） |

### 3.2 salaries 表（员工工资表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份（YYYYMM） |
| salary_amount | int | 该月工资金额 |

### 3.3 results 表（计算结果表）
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司缴纳金额 |

## 4. 核心业务逻辑

### 4.1 计算流程
1. 从 `salaries` 表中读取所有数据
2. 按员工姓名 (`employee_name`) 分组，计算出每位员工的"年度月平均工资"
3. 从 `cities` 表中获取佛山的 year、base_min、base_max 和 rate
4. 对于每位员工，将其"年度月平均工资"与佛山的基数上下限进行比较，确定"最终缴费基数"
   - 低于下限用下限
   - 高于上限用上限
   - 在中间则用平均工资本身
5. 根据"最终缴费基数"和 rate，计算出"公司应缴纳金额" = 缴费基数 × 比例
6. 将每位员工的计算结果存入 `results` 表

### 4.2 核心函数
- `calculateAverageSalary()` - 计算员工年度月平均工资
- `determineContributionBase()` - 确定最终缴费基数
- `calculateAndStoreResults()` - 执行完整计算流程并存储结果

## 5. 前端页面功能

### 5.1 / (主页)
- 两个功能卡片：数据上传、结果查询
- 使用 Next.js Link 组件实现路由跳转

### 5.2 /upload (数据上传页)
- 上传城市标准 Excel 文件 → 插入 cities 表
- 上传员工工资 Excel 文件 → 插入 salaries 表
- 执行计算按钮 → 触发核心计算逻辑

### 5.3 /results (结果查询页)
- 页面加载时自动从 results 表获取数据
- 使用 Tailwind CSS 表格展示结果
- 底部显示合计金额

## 6. 项目文件结构

```
social-insurance-calculator/
├── .env.local                 # Supabase 配置（需用户填写）
├── src/
│   ├── app/
│   │   ├── page.tsx           # 主页
│   │   ├── upload/
│   │   │   └── page.tsx      # 数据上传页
│   │   └── results/
│   │       └── page.tsx      # 结果查询页
│   └── lib/
│       ├── supabase.ts       # Supabase 客户端
│       ├── excelParser.ts    # Excel 解析函数
│       └── calculations.ts   # 核心计算逻辑
└── supabase/
    └── schema.sql            # 数据库建表脚本
```

## 7. 开发步骤 (TodoList)

- [x] 1. 创建 Next.js 项目
- [x] 2. 安装项目依赖 (supabase, xlsx)
- [x] 3. 创建 Supabase 客户端配置
- [x] 4. 创建数据库 SQL 脚本
- [x] 5. 创建 Excel 解析函数
- [x] 6. 创建核心计算逻辑
- [x] 7. 开发主页 (/)
- [x] 8. 开发数据上传页 (/upload)
- [x] 9. 开发结果查询页 (/results)
- [ ] 10. 配置 Supabase 并运行测试

## 8. 使用说明

### 8.1 初始化 Supabase
1. 登录 Supabase Dashboard
2. 创建新项目
3. 在 SQL Editor 中执行 `supabase/schema.sql` 脚本建表
4. 复制项目 URL 和 Anonymous Key 到 `.env.local`

### 8.2 测试流程
1. 启动开发服务器：`npm run dev`
2. 访问 http://localhost:3000
3. 进入"数据上传"页面，上传城市标准和工资数据
4. 点击"执行计算并存储结果"
5. 进入"结果查询"页面查看计算结果

## 9. Excel 数据格式

### 城市标准 (cities.xlsx)
| city_name | year | base_min | base_max | rate |
|------------|------|-----------|-----------|------|
| 佛山 | 2024 | 2366 | 26421 | 0.15 |

### 员工工资 (salaries.xlsx)
| employee_id | employee_name | month | salary_amount |
|-------------|----------------|-------|---------------|
| E001 | 张三 | 202401 | 15000 |
| E001 | 张三 | 202402 | 15000 |
| ... | ... | ... | ... |
