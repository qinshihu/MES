import React, { useState, useEffect } from 'react'
import { Card, Tabs, Table, Button, Modal, Form, Input, Select, DatePicker, message, Space, Tag } from 'antd'
import { PlusOutlined, EditOutlined, PlayCircleOutlined } from '@ant-design/icons'
import axios from 'axios'
import dayjs from 'dayjs'

const { Option } = Select

const Production: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [orders, setOrders] = useState<any[]>([])
  const [records, setRecords] = useState<any[]>([])
  const [schedule, setSchedule] = useState<any[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [recordModalVisible, setRecordModalVisible] = useState(false)
  const [editingOrder, setEditingOrder] = useState<any>(null)
  const [equipment, setEquipment] = useState<any[]>([])
  const [form] = Form.useForm()
  const [recordForm] = Form.useForm()

  useEffect(() => {
    fetchOrders()
    fetchRecords()
    fetchSchedule()
    fetchEquipment()
  }, [])

  const fetchEquipment = async () => {
    try {
      const response = await axios.get('/api/equipment')
      setEquipment(response.data)
    } catch (error) {
      console.error('获取设备列表失败:', error)
    }
  }

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/production/orders')
      setOrders(response.data)
    } catch (error) {
      message.error('获取生产订单失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchRecords = async () => {
    try {
      const response = await axios.get('/api/production/records')
      setRecords(response.data)
    } catch (error) {
      console.error('获取生产记录失败:', error)
    }
  }

  const fetchSchedule = async () => {
    try {
      const response = await axios.get('/api/production/schedule')
      setSchedule(response.data)
    } catch (error) {
      console.error('获取生产排程失败:', error)
    }
  }

  const handleCreateOrder = async (values: any) => {
    try {
      await axios.post('/api/production/orders', values)
      message.success('创建订单成功')
      setModalVisible(false)
      form.resetFields()
      fetchOrders()
    } catch (error) {
      message.error('创建订单失败')
    }
  }

  const handleUpdateOrder = async (values: any) => {
    try {
      await axios.put(`/api/production/orders/${editingOrder.id}`, values)
      message.success('更新订单成功')
      setModalVisible(false)
      setEditingOrder(null)
      form.resetFields()
      fetchOrders()
    } catch (error) {
      message.error('更新订单失败')
    }
  }

  const handleCreateRecord = async (values: any) => {
    try {
      await axios.post('/api/production/records', values)
      message.success('创建生产记录成功')
      setRecordModalVisible(false)
      recordForm.resetFields()
      fetchRecords()
    } catch (error) {
      message.error('创建生产记录失败')
    }
  }

  const handleStartOrder = async (orderId: number) => {
    try {
      await axios.put(`/api/production/orders/${orderId}`, {
        status: 'in_progress',
        actual_start_date: new Date().toISOString()
      })
      message.success('订单已开始生产')
      fetchOrders()
      fetchSchedule()
    } catch (error) {
      message.error('开始生产失败')
    }
  }

  const orderColumns = [
    { title: '订单号', dataIndex: 'order_number', key: 'order_number' },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: string) => {
        const priorityMap: Record<string, { text: string, color: string }> = {
          high: { text: '高', color: 'red' },
          normal: { text: '中', color: 'blue' },
          low: { text: '低', color: 'green' }
        }
        const { text, color } = priorityMap[priority] || { text: priority, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    },
    { title: '计划开始', dataIndex: 'planned_start_date', key: 'planned_start_date' },
    { title: '计划结束', dataIndex: 'planned_end_date', key: 'planned_end_date' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { text: string, color: string }> = {
          pending: { text: '待生产', color: 'default' },
          in_progress: { text: '生产中', color: 'processing' },
          completed: { text: '已完成', color: 'success' }
        }
        const { text, color } = statusMap[status] || { text: status, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="small">
          {record.status === 'pending' && (
            <Button
              type="link"
              icon={<PlayCircleOutlined />}
              onClick={() => handleStartOrder(record.id)}
            >
              开始
            </Button>
          )}
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingOrder(record)
              form.setFieldsValue({
                ...record,
                planned_start_date: record.planned_start_date ? dayjs(record.planned_start_date) : null,
                planned_end_date: record.planned_end_date ? dayjs(record.planned_end_date) : null
              })
              setModalVisible(true)
            }}
          >
            编辑
          </Button>
        </Space>
      )
    }
  ]

  const recordColumns = [
    { title: '时间', dataIndex: 'record_time', key: 'record_time' },
    { title: '订单号', dataIndex: 'order_number', key: 'order_number' },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
    { title: '设备', dataIndex: 'equipment_name', key: 'equipment_name' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { text: string, color: string }> = {
          completed: { text: '完成', color: 'success' },
          failed: { text: '失败', color: 'error' }
        }
        const { text, color } = statusMap[status] || { text: status, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    }
  ]

  const scheduleColumns = [
    { title: '订单号', dataIndex: 'order_number', key: 'order_number' },
    { title: '产品名称', dataIndex: 'product_name', key: 'product_name' },
    { title: '数量', dataIndex: 'quantity', key: 'quantity' },
    { title: '优先级', dataIndex: 'priority', key: 'priority' },
    { title: '计划开始', dataIndex: 'planned_start_date', key: 'planned_start_date' },
    { title: '计划结束', dataIndex: 'planned_end_date', key: 'planned_end_date' },
    { title: '生产记录数', dataIndex: 'record_count', key: 'record_count' }
  ]

  const tabItems = [
    {
      key: 'orders',
      label: '生产订单',
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingOrder(null)
              form.resetFields()
              setModalVisible(true)
            }}
            style={{ marginBottom: 16 }}
          >
            新建订单
          </Button>
          <Table
            columns={orderColumns}
            dataSource={orders}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      )
    },
    {
      key: 'records',
      label: '生产记录',
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              recordForm.resetFields()
              setRecordModalVisible(true)
            }}
            style={{ marginBottom: 16 }}
          >
            新建记录
          </Button>
          <Table
            columns={recordColumns}
            dataSource={records}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </div>
      )
    },
    {
      key: 'schedule',
      label: '生产排程',
      children: (
        <Table
          columns={scheduleColumns}
          dataSource={schedule}
          rowKey="id"
          pagination={false}
        />
      )
    }
  ]

  return (
    <div>
      <Card>
        <Tabs items={tabItems} />
      </Card>

      <Modal
        title={editingOrder ? '编辑订单' : '新建订单'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setEditingOrder(null)
          form.resetFields()
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingOrder ? handleUpdateOrder : handleCreateOrder}
        >
          <Form.Item
            name="order_number"
            label="订单号"
            rules={[{ required: true, message: '请输入订单号' }]}
          >
            <Input placeholder="PO-2024-001" />
          </Form.Item>
          <Form.Item
            name="product_name"
            label="产品名称"
            rules={[{ required: true, message: '请输入产品名称' }]}
          >
            <Input placeholder="产品名称" />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="数量"
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <Input type="number" placeholder="1000" />
          </Form.Item>
          <Form.Item
            name="priority"
            label="优先级"
            rules={[{ required: true, message: '请选择优先级' }]}
          >
            <Select placeholder="选择优先级">
              <Option value="high">高</Option>
              <Option value="normal">中</Option>
              <Option value="low">低</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="planned_start_date"
            label="计划开始日期"
            rules={[{ required: true, message: '请选择计划开始日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="planned_end_date"
            label="计划结束日期"
            rules={[{ required: true, message: '请选择计划结束日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              {editingOrder ? '更新' : '创建'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="新建生产记录"
        open={recordModalVisible}
        onCancel={() => {
          setRecordModalVisible(false)
          recordForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={recordForm}
          layout="vertical"
          onFinish={handleCreateRecord}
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
            name="equipment_id"
            label="设备"
            rules={[{ required: true, message: '请选择设备' }]}
          >
            <Select placeholder="选择设备">
              {equipment.map((eq: any) => (
                <Option key={eq.id} value={eq.id}>
                  {eq.name}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="quantity"
            label="数量"
            rules={[{ required: true, message: '请输入数量' }]}
          >
            <Input type="number" placeholder="100" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="选择状态">
              <Option value="completed">完成</Option>
              <Option value="failed">失败</Option>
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
    </div>
  )
}

export default Production