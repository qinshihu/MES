import React, { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table, DatePicker, Spin } from 'antd'
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons'
import axios from 'axios'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import dayjs from 'dayjs'

const { RangePicker } = DatePicker

interface DashboardData {
  orders: any
  equipment: any
  quality: any
  production: any
}

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<DashboardData | null>(null)
  const [equipmentStatus, setEquipmentStatus] = useState<any[]>([])
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs().subtract(30, 'days'),
    dayjs()
  ])

  useEffect(() => {
    fetchDashboardData()
  }, [dateRange])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      const [overviewRes, productionTrendRes, qualityTrendRes, equipmentStatusRes] = await Promise.all([
        axios.get('/api/dashboard/overview', {
          params: {
            start_date: dateRange[0].format('YYYY-MM-DD'),
            end_date: dateRange[1].format('YYYY-MM-DD')
          }
        }),
        axios.get('/api/dashboard/production-trend', {
          params: {
            start_date: dateRange[0].format('YYYY-MM-DD'),
            end_date: dateRange[1].format('YYYY-MM-DD')
          }
        }),
        axios.get('/api/dashboard/quality-trend', {
          params: {
            start_date: dateRange[0].format('YYYY-MM-DD'),
            end_date: dateRange[1].format('YYYY-MM-DD')
          }
        }),
        axios.get('/api/dashboard/equipment-status')
      ])

      setData({
        ...overviewRes.data,
        productionTrend: productionTrendRes.data,
        qualityTrend: qualityTrendRes.data
      })
      setEquipmentStatus(equipmentStatusRes.data)
    } catch (error) {
      console.error('获取仪表盘数据失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const equipmentColumns = [
    { title: '设备名称', dataIndex: 'name', key: 'name' },
    { title: '设备编号', dataIndex: 'code', key: 'code' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { text: string, color: string }> = {
          active: { text: '运行中', color: 'green' },
          maintenance: { text: '维护中', color: 'orange' },
          inactive: { text: '停机', color: 'red' }
        }
        const { text, color } = statusMap[status] || { text: status, color: 'default' }
        return <span style={{ color }}>{text}</span>
      }
    },
    { title: '待维护', dataIndex: 'pending_maintenance', key: 'pending_maintenance' },
    { title: '平均OEE', dataIndex: 'avg_oee_30d', key: 'avg_oee_30d', render: (val: number) => val ? `${val}%` : '-' }
  ]

  if (loading || !data) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card>
            <RangePicker value={dateRange} onChange={(dates: any) => setDateRange(dates)} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="生产订单"
              value={data.orders?.total_orders || 0}
              valueStyle={{ color: '#3f8600' }}
              prefix={<ArrowUpOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="进行中订单"
              value={data.orders?.in_progress_orders || 0}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="设备总数"
              value={data.equipment?.total_equipment || 0}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="质量检验"
              value={data.quality?.total_inspections || 0}
              valueStyle={{ color: '#fa8c16' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="生产趋势">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.productionTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="total_quantity" stroke="#8884d8" name="生产数量" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="质量趋势">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.qualityTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="defect_rate" stroke="#82ca9d" name="不良率(%)" />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="设备状态">
            <Table
              columns={equipmentColumns}
              dataSource={equipmentStatus}
              rowKey="id"
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default Dashboard