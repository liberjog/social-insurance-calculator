'use client'

import { useEffect, useState } from 'react'
import { getSupabaseClient } from '@/lib/supabase'
import Link from 'next/link'

interface ResultData {
  id: number
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
}

export default function ResultsPage() {
  const [results, setResults] = useState<ResultData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchResults()
  }, [])

  const fetchResults = async () => {
    setLoading(true)
    try {
      const supabase = getSupabaseClient()
      const { data, error } = await supabase
        .from('results')
        .select('*')
        .order('employee_name')

      if (error) throw new Error(error.message)
      setResults(data || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">结果查询</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg text-gray-700 transition-colors"
          >
            返回首页
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">加载中...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-500">{error}</div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              暂无计算结果，请先前往
              <Link href="/upload" className="text-blue-600 hover:underline mx-1">
                数据上传
              </Link>
              页面执行计算
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                      员工姓名
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      年度月平均工资
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      最终缴费基数
                    </th>
                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">
                      公司缴纳金额
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {results.map((result) => (
                    <tr key={result.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-gray-800">
                        {result.employee_name}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        ¥{result.avg_salary.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600">
                        ¥{result.contribution_base.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-green-600">
                        ¥{result.company_fee.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <td className="px-6 py-4 font-semibold text-gray-800">合计</td>
                    <td className="px-6 py-4 text-right text-gray-600">
                      ¥{results.reduce((sum, r) => sum + r.avg_salary, 0).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right text-gray-600">
                      -
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-green-700">
                      ¥{results.reduce((sum, r) => sum + r.company_fee, 0).toLocaleString()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
