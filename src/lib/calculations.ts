import { getSupabaseClient } from './supabase'
import { SalaryData, CityData } from './excelParser'

// 计算结果数据类型
export interface CalculationResult {
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
}

// 计算每位员工的年度月平均工资
function calculateAverageSalary(salaries: SalaryData[]): Map<string, number> {
  const employeeSalaries = new Map<string, number[]>()

  // 按员工分组
  for (const salary of salaries) {
    const existing = employeeSalaries.get(salary.employee_name) || []
    existing.push(salary.salary_amount)
    employeeSalaries.set(salary.employee_name, existing)
  }

  // 计算每位员工的平均工资
  const avgSalaries = new Map<string, number>()
  for (const [name, amounts] of employeeSalaries.entries()) {
    const sum = amounts.reduce((a, b) => a + b, 0)
    avgSalaries.set(name, sum / amounts.length)
  }

  return avgSalaries
}

// 根据基数上下限规则确定最终缴费基数
function determineContributionBase(avgSalary: number, city: CityData): number {
  if (avgSalary < city.base_min) {
    return city.base_min
  } else if (avgSalary > city.base_max) {
    return city.base_max
  }
  return avgSalary
}

// 核心计算函数
export async function calculateAndStoreResults(): Promise<CalculationResult[]> {
  const supabase = getSupabaseClient()

  // 1. 从 salaries 表中读取所有数据
  const { data: salaries, error: salariesError } = await supabase
    .from('salaries')
    .select('*')

  if (salariesError) throw new Error(`获取工资数据失败: ${salariesError.message}`)
  if (!salaries || salaries.length === 0) {
    throw new Error('工资表中没有数据')
  }

  // 2. 从 cities 表中获取佛山的标准
  const { data: cities, error: citiesError } = await supabase
    .from('cities')
    .select('*')
    .eq('city_name', '佛山')
    .limit(1)

  if (citiesError) throw new Error(`获取城市数据失败: ${citiesError.message}`)
  if (!cities || cities.length === 0) {
    throw new Error('城市表中没有佛山的数据，请先上传城市标准数据')
  }

  const city = cities[0]

  // 3. 按员工姓名分组，计算年度月平均工资
  const avgSalaries = calculateAverageSalary(salaries as SalaryData[])

  // 4. 计算每位员工的结果
  const results: CalculationResult[] = []
  for (const [name, avgSalary] of avgSalaries.entries()) {
    // 确定最终缴费基数
    const contributionBase = determineContributionBase(avgSalary, city as CityData)

    // 计算公司应缴纳金额
    const companyFee = contributionBase * city.rate

    results.push({
      employee_name: name,
      avg_salary: Math.round(avgSalary * 100) / 100,
      contribution_base: contributionBase,
      company_fee: Math.round(companyFee * 100) / 100
    })
  }

  // 5. 清空旧结果并插入新结果
  await supabase.from('results').delete().neq('id', 0)

  const { error: insertError } = await supabase
    .from('results')
    .insert(results)

  if (insertError) {
    throw new Error(`存储计算结果失败: ${insertError.message}`)
  }

  return results
}
