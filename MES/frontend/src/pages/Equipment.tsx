import React, { useState, useEffect } from 'react'
import { Card, Tabs, Table, Button, Modal, Form, Input, Select, DatePicker, message, Space, Tag, Statistic, Row, Col } from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import axios from 'axios'
import dayjs from 'dayjs'

const { Option } = Select

const Equipment: React.FC = () => {
  const [loading, setLoading] = useState(false)
  const [equipment, setEquipment] = useState<any[]>([])
  const [selectedEquipment, setSelectedEquipment] = useState<any>(null)
  const [oeeData, setOeeData] = useState<any[]>([])
  const [maintenanceRecords, setMaintenanceRecords] = useState<any[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [maintenanceModalVisible, setMaintenanceModalVisible] = useState(false)
  const [editingEquipment, setEditingEquipment] = useState<any>(null)
  const [form] = Form.useForm()
  const [maintenanceForm] = Form.useForm()

  useEffect(() => {
    fetchEquipment()
  }, [])

  const fetchEquipment = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/equipment')
      setEquipment(response.data)
    } catch (error) {
      message.error('获取设备列表失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchOeeData = async (equipmentId: number) => {
    try {
      const response = await axios.get(`/api/equipment/${equipmentId}/oee`, {
        params: {
          start_date: dayjs().subtract(30, 'days').format('YYYY-MM-DD'),
          end_date: dayjs().format('YYYY-MM-DD')
        }
      })
      setOeeData(response.data)
    } catch (error) {
      console.error('获取OEE数据失败:', error)
    }
  }

  const fetchMaintenanceRecords = async (equipmentId: number) => {
    try {
      const response = await axios.get(`/api/equipment/${equipmentId}/maintenance`)
      setMaintenanceRecords(response.data)
    } catch (error) {
      console.error('获取维护记录失败:', error)
    }
  }

  const handleCreateEquipment = async (values: any) => {
    try {
      await axios.post('/api/equipment', values)
      message.success('创建设备成功')
      setModalVisible(false)
      form.resetFields()
      fetchEquipment()
    } catch (error) {
      message.error('创建设备失败')
    }
  }

  const handleUpdateEquipment = async (values: any) => {
    try {
      await axios.put(`/api/equipment/${editingEquipment.id}`, values)
      message.success('更新设备成功')
      setModalVisible(false)
      setEditingEquipment(null)
      form.resetFields()
      fetchEquipment()
    } catch (error) {
      message.error('更新设备失败')
    }
  }

  const handleCreateMaintenance = async (values: any) => {
    try {
      await axios.post(`/api/equipment/${selectedEquipment.id}/maintenance`, values)
      message.success('创建维护记录成功')
      setMaintenanceModalVisible(false)
      maintenanceForm.resetFields()
      fetchMaintenanceRecords(selectedEquipment.id)
    } catch (error) {
      message.error('创建维护记录失败')
    }
  }

  const handleSelectEquipment = (record: any) => {
    setSelectedEquipment(record)
    fetchOeeData(record.id)
    fetchMaintenanceRecords(record.id)
  }

  const equipmentColumns = [
    { title: '设备名称', dataIndex: 'name', key: 'name' },
    { title: '设备编号', dataIndex: 'code', key: 'code' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '型号', dataIndex: 'model', key: 'model' },
    { title: '制造商', dataIndex: 'manufacturer', key: 'manufacturer' },
    { title: '安装日期', dataIndex: 'installation_date', key: 'installation_date' },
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
        return <Tag color={color}>{text}</Tag>
      }
    },
    { title: '待维护', dataIndex: 'pending_maintenance', key: 'pending_maintenance' },
    {
      title: '操作',
      key: 'action',
      render: (_: any, record: any) => (
        <Space size="small">
          <Button
            type="link"
            onClick={() => handleSelectEquipment(record)}
          >
            查看详情
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => {
              setEditingEquipment(record)
              form.setFieldsValue({
                ...record,
                installation_date: record.installation_date ? dayjs(record.installation_date) : null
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

  const oeeColumns = [
    { title: '日期', dataIndex: 'record_date', key: 'record_date' },
    { title: '可用率(%)', dataIndex: 'availability', key: 'availability' },
    { title: '性能率(%)', dataIndex: 'performance', key: 'performance' },
    { title: '质量率(%)', dataIndex: 'quality', key: 'quality' },
    { title: 'OEE(%)', dataIndex: 'oee', key: 'oee' }
  ]

  const maintenanceColumns = [
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '计划日期', dataIndex: 'scheduled_date', key: 'scheduled_date' },
    { title: '完成日期', dataIndex: 'completed_date', key: 'completed_date' },
    { title: '操作员', dataIndex: 'operator_name', key: 'operator_name' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => {
        const statusMap: Record<string, { text: string, color: string }> = {
          pending: { text: '待处理', color: 'default' },
          in_progress: { text: '进行中', color: 'processing' },
          completed: { text: '已完成', color: 'success' }
        }
        const { text, color } = statusMap[status] || { text: status, color: 'default' }
        return <Tag color={color}>{text}</Tag>
      }
    }
  ]

  const tabItems = [
    {
      key: 'list',
      label: '设备列表',
      children: (
        <div>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingEquipment(null)
              form.resetFields()
              setModalVisible(true)
            }}
            style={{ marginBottom: 16 }}
          >
            新建设备
          </Button>
          <Table
            columns={equipmentColumns}
            dataSource={equipment}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      )
    },
    {
      key: 'detail',
      label: '设备详情',
      disabled: !selectedEquipment,
      children: selectedEquipment ? (
        <div>
          <Card title={selectedEquipment.name} style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col span={6}>
                <Statistic title="设备编号" value={selectedEquipment.code} />
              </Col>
              <Col span={6}>
                <Statistic title="类型" value={selectedEquipment.type || '-'} />
              </Col>
              <Col span={6}>
                <Statistic title="型号" value={selectedEquipment.model || '-'} />
              </Col>
              <Col span={6}>
                <Statistic title="制造商" value={selectedEquipment.manufacturer || '-'} />
              </Col>
            </Row>
          </Card>

          <Card title="OEE数据" style={{ marginBottom: 16 }}>
            <Table
              columns={oeeColumns}
              dataSource={oeeData}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>

          <Card
            title="维护记录"
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  maintenanceForm.resetFields()
                  setMaintenanceModalVisible(true)
                }}
              >
                新建维护记录
              </Button>
            }
          >
            <Table
              columns={maintenanceColumns}
              dataSource={maintenanceRecords}
              rowKey="id"
              pagination={{ pageSize: 10 }}
            />
          </Card>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
          请选择一个设备查看详情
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
        title={editingEquipment ? '编辑设备' : '新建设备'}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false)
          setEditingEquipment(null)
          form.resetFields()
        }}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={editingEquipment ? handleUpdateEquipment : handleCreateEquipment}
        >
          <Form.Item
            name="name"
            label="设备名称"
            rules={[{ required: true, message: '请输入设备名称' }]}
          >
            <Input placeholder="设备名称" />
          </Form.Item>
          <Form.Item
            name="code"
            label="设备编号"
            rules={[{ required: true, message: '请输入设备编号' }]}
          >
            <Input placeholder="EQ-001" />
          </Form.Item>
          <Form.Item name="type" label="设备类型">
            <Input placeholder="设备类型" />
          </Form.Item>
          <Form.Item name="model" label="设备型号">
            <Input placeholder="设备型号" />
          </Form.Item>
          <Form.Item name="manufacturer" label="制造商">
            <Input placeholder="制造商" />
          </Form.Item>
          <Form.Item name="installation_date" label="安装日期">
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="选择状态">
              <Option value="active">运行中</Option>
              <Option value="maintenance">维护中</Option>
              <Option value="inactive">停机</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              {editingEquipment ? '更新' : '创建'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="新建维护记录"
        open={maintenanceModalVisible}
        onCancel={() => {
          setMaintenanceModalVisible(false)
          maintenanceForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={maintenanceForm}
          layout="vertical"
          onFinish={handleCreateMaintenance}
        >
          <Form.Item
            name="type"
            label="维护类型"
            rules={[{ required: true, message: '请输入维护类型' }]}
          >
            <Input placeholder="预防性维护 / 纠正性维护" />
          </Form.Item>
          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true, message: '请输入描述' }]}
          >
            <Input.TextArea rows={3} placeholder="维护描述" />
          </Form.Item>
          <Form.Item
            name="scheduled_date"
            label="计划日期"
            rules={[{ required: true, message: '请选择计划日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="选择状态">
              <Option value="pending">待处理</Option>
              <Option value="in_progress">进行中</Option>
              <Option value="completed">已完成</Option>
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

export default Equipment