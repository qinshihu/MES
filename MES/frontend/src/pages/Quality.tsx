import React, { useState, useEffect } from 'react'
import { Card, Tabs, Table, Button, Modal, Form, Input, Select, DatePicker, message, Space, Tag, Statistic, Row, Col } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import axios from 'axios'
import dayjs from 'dayjs'

const { Option } = Select

const Quality: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [inspections, setInspections] = useState<any[]>([])
  const [defects, setDefects] = useState<any[]>([])
  const [statistics, setStatistics] = useState<any>(null)
  const [inspectionModalVisible, setInspectionModalVisible] = useState(false)
  const [defectModalVisible, setDefectModalVisible] = useState(false)
  const [selectedInspection, setSelectedInspection] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [inspectionForm] = Form.useForm()
  const [defectForm] = Form.useForm()

  useEffect(() => {
    fetchInspections()
    fetchDefects()
    fetchStatistics()
    fetchOrders()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/api/production/orders')
      setOrders(response.data)
    } catch (error) {
      console.error('获取订单列表失败:', error)
    }
  }

  const fetchInspections = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/quality/inspections', {
        params: {
          start_date: dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
          end_date: dayjs().format('YYYY-MM-DD')
        }
      })
      setInspections(response.data)
    } catch (error) {
      message.error('获取质量检验失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchDefects = async () => {
    try {
      const response = await axios.get('/api/quality/defects', {
        params: {
          start_date: dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
          end_date: dayjs().format('YYYY-MM-DD')
        }
      })
      setDefects(response.data)
    } catch (error) {
      console.error('获取不良品记录失败:', error)
    }
  }

  const fetchStatistics = async () => {
    try {
      const response = await axios.get('/api/quality/statistics', {
        params: {
          start_date: dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
          end_date: dayjs().format('YYYY-MM-DD')
        }
      })
      setStatistics(response.data)
    } catch (error) {
      console.error('获取质量统计失败:', error)
    }
  }

  const handleCreateInspection = async (values: any) => {
    try {
      await axios.post('/api/quality/inspections', values)
      message.success('创建质量检验成功')
      setInspectionModalVisible(false)
      inspectionForm.resetFields()
      fetchInspections()
      fetchStatistics()
    } catch (error) {
      message.error('创建质量检验失败')
    }
  }

  const handleCreateDefect = async (values: any) => {
    try {
      await axios.post('/api/quality/defects', values)
      message.success('创建不良品记录成功')
      setDefectModalVisible(false)
      defectForm.resetFields()
      fetchDefects()
    } catch (error) {
      message.error('创建不良品记录失败')
    }
  }

  const inspectionColumns = [
    { title: '检验日期', dataIndex: 'inspection_date', key: 'inspection_date' },
    { title: '订单号', dataIndex: 'order_number', key: 'order_number' },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
    { title: '检验员', dataIndex: 'inspector_name', key: 'inspector_name' },
    { title: '样本数量', dataIndex: 'sample_size', key: 'sample_size' },
    { title: '不良品数', dataIndex: 'defect_count', key: 'defect_count' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { text: string, color: string }> = {
          pending: { text: '待检验', color: 'default' },
          passed: { text: '合格', color: 'success' },
          failed: { text: '不合格', color: 'error' }
        }
        const { text, color } = statusMap[status] || { text: status, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    }
  ]

  const defectColumns = [
    { title: '检验日期', dataIndex: 'inspection_date', key: 'inspection_date' },
    { title: '订单号', dataIndex: 'order_number', key: 'order_number' },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
    { title: '不良类型', dataIndex: 'defect_type', key: 'defect_type' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    {
      title: '严重程度',
      dataIndex: 'severity',
      key: 'severity',
      render: (severity: string) => {
        const severityMap: Record<string, { text: string, color: string }> = {
          critical: { text: '严重', color: 'red' },
          major: { text: '重要', color: 'orange' },
          minor: { text: '轻微', color: 'green' }
        }
        const { text, color } = severityMap[severity] || { text: severity, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    }
  ]

  const tabItems = [
    {
      key: 'overview',
      label: '质量概览',
      children: statistics ? (
        <div>
          <Row gutter={16} style={{ marginBottom: 16 }}>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="总检验次数"
                  value={statistics.total_inspections}
                  valueStyle={{ color: '#3f8600' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="合格次数"
                  value={statistics.passed_inspections}
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="不合格次数"
                  value={statistics.failed_inspections}
                  valueStyle={{ color: '#cf1322' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card>
                <Statistic
                  title="不良率"
                  value={statistics.defect_rate}
                  suffix="%"
                  valueStyle={{ color: statistics.defect_rate > 5 ? '#cf1322' : '#3f8600' }}
                />
              </Card>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Card>
                <Statistic
                  title="总样本数"
                  value={statistics.total_sampled}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12}>
              <Card>
                <Statistic
                  title="总不良品数"
                  value={statistics.total_defects}
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Card>
            </Col>
          </Row>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
          加载中...
        </div>
      )
    },
    {
      key: 'inspections',
      label: '质量检验',
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              inspectionForm.resetFields()
              setInspectionModalVisible(true)
            }}
            style={{ marginBottom: 16 }}
          >
            新建检验
          </Button>
          <Table
            columns={inspectionColumns}
            dataSource={inspections}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      )
    },
    {
      key: 'defects',
      label: '不良品记录',
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              defectForm.resetFields()
              setDefectModalVisible(true)
            }}
            style={{ marginBottom: 16 }}
          >
            新建不良品记录
          </Button>
          <Table
            columns={defectColumns}
            dataSource={defects}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </div>
      )
    }
  ]

  return (
    <div>
      <Card>
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title="新建质量检验"
        open={inspectionModalVisible}
        onCancel={() => {
          setInspectionModalVisible(false)
          inspectionForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={inspectionForm}
          layout="vertical"
          onFinish={handleCreateInspection}
        >
          <Form.Item
            name="production_order_id"
            label="生产订单"
            rules={[{ required: true, message: '请选择生产订单' }]}
          >
            <Select placeholder="选择生产订单">
              {orders.map((order: any) => (
                <Option key={order.id} value={order.id}>
                  {order.order_number} - {order.product_name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="inspector_id"
            label="检验员"
            rules={[{ required: true, message: '请输入检验员ID' }]}
          >
            <Input type="number" placeholder="检验员ID" />
          </Form.Item>
          <Form.Item
            name="inspection_date"
            label="检验日期"
            rules={[{ required: true, message: '请选择检验日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="sample_size"
            label="样本数量"
            rules={[{ required: true, message: '请输入样本数量' }]}
          >
            <Input type="number" placeholder="样本数量" />
          </Form.Item>
          <Form.Item
            name="defect_count"
            label="不良品数"
            rules={[{ required: true, message: '请输入不良品数' }]}
          >
            <Input type="number" placeholder="不良品数" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="选择状态">
              <Option value="pending">待检验</Option>
              <Option value="passed">合格</Option>
              <Option value="failed">不合格</Option>
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <Input.TextArea rows={3} placeholder="备注信息" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              创建
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="新建不良品记录"
        open={defectModalVisible}
        onCancel={() => {
          setDefectModalVisible(false)
          defectForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={defectForm}
          layout="vertical"
          onFinish={handleCreateDefect}
        >
          <Form.Item
            name="inspection_id"
            label="质量检验"
            rules={[{ required: true, message: '请选择质量检验' }]}
          >
            <Select placeholder="选择质量检验">
              {inspections.map((inspection: any) => (
                <Option key={inspection.id} value={inspection.id}>
                  {inspection.order_number} - {inspection.inspection_date}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="defect_type"
            label="不良类型"
            rules={[{ required: true, message: '请输入不良类型' }]}
          >
            <Input placeholder="不良类型" />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="数量"
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <Input type="number" placeholder="数量" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={3} placeholder="描述" />
          </Form.Item>
          <Form.Item
            name="severity"
            label="严重程度"
            rules={[{ required: true, message: '请选择严重程度' }]}
          >
            <Select placeholder="选择严重程度">
              <Option value="critical">严重</Option>
              <Option value="major">重要</Option>
              <Option value="minor">轻微</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              创建
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default Quality