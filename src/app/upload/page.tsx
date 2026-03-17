'use client'

import { useState, useRef } from 'react'
import { getSupabaseClient } from '@/lib/supabase'
import { parseCitiesExcel, parseSalariesExcel, CityData, SalaryData } from '@/lib/excelParser'
import { calculateAndStoreResults } from '@/lib/calculations'
import Link from 'next/link'

export default function UploadPage() {
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const citiesRef = useRef<HTMLInputElement>(null)
  const salariesRef = useRef<HTMLInputElement>(null)

  // 上传城市标准数据
  const handleCitiesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setStatus('正在解析城市标准数据...')

    try {
      const supabase = getSupabaseClient()
      const buffer = await file.arrayBuffer()
      const cities = parseCitiesExcel(buffer)

      const { error } = await supabase.from('cities').insert(cities)

      if (error) throw new Error(`上传失败: ${error.message}`)

      setStatus(`城市标准数据上传成功！共 ${cities.length} 条记录`)
    } catch (err: any) {
      setStatus(`错误: ${err.message}`)
    } finally {
      setLoading(false)
      if (citiesRef.current) citiesRef.current.value = ''
    }
  }

  // 上传员工工资数据
  const handleSalariesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLoading(true)
    setStatus('正在解析员工工资数据...')

    try {
      const supabase = getSupabaseClient()
      const buffer = await file.arrayBuffer()
      const salaries = parseSalariesExcel(buffer)

      const { error } = await supabase.from('salaries').insert(salaries)

      if (error) throw new Error(`上传失败: ${error.message}`)

      setStatus(`员工工资数据上传成功！共 ${salaries.length} 条记录`)
    } catch (err: any) {
      setStatus(`错误: ${err.message}`)
    } finally {
      setLoading(false)
      if (salariesRef.current) salariesRef.current.value = ''
    }
  }

  // 执行计算
  const handleCalculate = async () => {
    setLoading(true)
    setStatus('正在执行计算...')

    try {
      const results = await calculateAndStoreResults()
      setStatus(`计算完成！共计算 ${results.length} 位员工的社保公积金费用`)
    } catch (err: any) {
      setStatus(`错误: ${err.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">数据上传</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 transition-colors"
          >
            返回首页
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 space-y-6">
          {/* 上传城市标准 */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-blue-400 transition-colors">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">上传城市标准</h2>
            <p className="text-gray-500 text-sm mb-4">
              上传包含城市社保标准的 Excel 文件（城市名、年份、基数上下限、缴纳比例）
            </p>
            <input
              ref={citiesRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleCitiesUpload}
              disabled={loading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          {/* 上传员工工资 */}
          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 hover:border-green-400 transition-colors">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">上传员工工资</h2>
            <p className="text-gray-500 text-sm mb-4">
              上传包含员工工资的 Excel 文件（工号、姓名、月份、工资）
            </p>
            <input
              ref={salariesRef}
              type="file"
              accept=".xlsx,.xls"
              onChange={handleSalariesUpload}
              disabled={loading}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
            />
          </div>

          {/* 执行计算按钮 */}
          <button
            onClick={handleCalculate}
            disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold rounded-xl transition-colors"
          >
            {loading ? '处理中...' : '执行计算并存储结果'}
          </button>

          {/* 状态提示 */}
          {status && (
            <div className={`p-4 rounded-xl ${status.startsWith('错误') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {status}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
