import * as XLSX from 'xlsx'

// 城市标准数据类型
export interface CityData {
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

// 员工工资数据类型
export interface SalaryData {
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

// 解析城市标准 Excel 文件
export function parseCitiesExcel(buffer: ArrayBuffer): CityData[] {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet)

  return data.map((row: any) => ({
    city_name: String(row.city_name || row.城市名 || ''),
    year: String(row.year || row.年份 || ''),
    base_min: Number(row.base_min || row.基数下限 || 0),
    base_max: Number(row.base_max || row.基数上限 || 0),
    rate: Number(row.rate || row.缴纳比例 || 0)
  }))
}

// 解析员工工资 Excel 文件
export function parseSalariesExcel(buffer: ArrayBuffer): SalaryData[] {
  const workbook = XLSX.read(buffer, { type: 'array' })
  const sheetName = workbook.SheetNames[0]
  const worksheet = workbook.Sheets[sheetName]
  const data = XLSX.utils.sheet_to_json(worksheet)

  return data.map((row: any) => ({
    employee_id: String(row.employee_id || row.工号 || ''),
    employee_name: String(row.employee_name || row.姓名 || ''),
    month: String(row.month || row.月份 || ''),
    salary_amount: Number(row.salary_amount || row.工资 || 0)
  }))
}
