-- MES系统数据库初始化脚本

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'operator',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建生产订单表
CREATE TABLE IF NOT EXISTS production_orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    quantity INTEGER NOT NULL,
    priority VARCHAR(20) DEFAULT 'normal',
    planned_start_date DATE,
    planned_end_date DATE,
    actual_start_date TIMESTAMP,
    actual_end_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建生产记录表
CREATE TABLE IF NOT EXISTS production_records (
    id SERIAL PRIMARY KEY,
    production_order_id INTEGER REFERENCES production_orders(id),
    equipment_id INTEGER REFERENCES equipment(id),
    quantity INTEGER NOT NULL,
    status VARCHAR(20) DEFAULT 'completed',
    operator_id INTEGER REFERENCES users(id),
    record_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT
);

-- 创建设备表
CREATE TABLE IF NOT EXISTS equipment (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(50),
    model VARCHAR(100),
    manufacturer VARCHAR(100),
    installation_date DATE,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建OEE数据表
CREATE TABLE IF NOT EXISTS oee_data (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(id),
    record_date DATE NOT NULL,
    availability DECIMAL(5,2),
    performance DECIMAL(5,2),
    quality DECIMAL(5,2),
    oee DECIMAL(5,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(equipment_id, record_date)
);

-- 创建维护记录表
CREATE TABLE IF NOT EXISTS maintenance_records (
    id SERIAL PRIMARY KEY,
    equipment_id INTEGER REFERENCES equipment(id),
    type VARCHAR(50),
    description TEXT,
    scheduled_date DATE,
    completed_date TIMESTAMP,
    operator_id INTEGER REFERENCES users(id),
    status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建质量检验表
CREATE TABLE IF NOT EXISTS quality_inspections (
    id SERIAL PRIMARY KEY,
    production_order_id INTEGER REFERENCES production_orders(id),
    inspector_id INTEGER REFERENCES users(id),
    inspection_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    sample_size INTEGER,
    defect_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建不良品记录表
CREATE TABLE IF NOT EXISTS defect_records (
    id SERIAL PRIMARY KEY,
    inspection_id INTEGER REFERENCES quality_inspections(id),
    defect_type VARCHAR(100),
    quantity INTEGER DEFAULT 1,
    description TEXT,
    severity VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引以提高查询性能
CREATE INDEX IF NOT EXISTS idx_production_orders_status ON production_orders(status);
CREATE INDEX IF NOT EXISTS idx_production_orders_dates ON production_orders(planned_start_date, planned_end_date);
CREATE INDEX IF NOT EXISTS idx_production_records_order ON production_records(production_order_id);
CREATE INDEX IF NOT EXISTS idx_production_records_equipment ON production_records(equipment_id);
CREATE INDEX IF NOT EXISTS idx_production_records_time ON production_records(record_time);
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_oee_equipment_date ON oee_data(equipment_id, record_date);
CREATE INDEX IF NOT EXISTS idx_maintenance_equipment ON maintenance_records(equipment_id);
CREATE INDEX IF NOT EXISTS idx_maintenance_status ON maintenance_records(status);
CREATE INDEX IF NOT EXISTS idx_quality_inspections_order ON quality_inspections(production_order_id);
CREATE INDEX IF NOT EXISTS idx_quality_inspections_date ON quality_inspections(inspection_date);
CREATE INDEX IF NOT EXISTS idx_defect_records_inspection ON defect_records(inspection_id);

-- 插入默认管理员用户（密码为 admin123）
INSERT INTO users (username, password, name, role) 
VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMye.IjzqAKL9xL5jvMFVdNJHvGCgTq/VEq', '系统管理员', 'admin')
ON CONFLICT (username) DO NOTHING;

-- 插入示例数据
INSERT INTO equipment (name, code, type, model, manufacturer, installation_date, status) VALUES
('数控机床A', 'EQ-001', 'CNC', 'DMG-1000', 'DMG', '2023-01-15', 'active'),
('注塑机B', 'EQ-002', 'Injection', 'Haitian-200', 'Haitian', '2023-03-20', 'active'),
('冲压机C', 'EQ-003', 'Press', 'Aida-500', 'Aida', '2023-06-10', 'active')
ON CONFLICT (code) DO NOTHING;

INSERT INTO production_orders (order_number, product_name, quantity, priority, planned_start_date, planned_end_date, status) VALUES
('PO-2024-001', '精密零件A', 1000, 'high', '2024-01-20', '2024-01-25', 'completed'),
('PO-2024-002', '塑料外壳B', 500, 'normal', '2024-01-22', '2024-01-28', 'in_progress'),
('PO-2024-003', '金属支架C', 800, 'normal', '2024-01-25', '2024-02-01', 'pending')
ON CONFLICT (order_number) DO NOTHING;