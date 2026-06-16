import { Card, Form, Select, Input, Button, Space, message, Row, Col, List, Tag, Statistic } from 'antd';
import { ArrowLeftOutlined, PlusOutlined, MinusOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { getEmployeesApi, getGiftboxTemplatesApi, getGiftboxItemsApi, createOrderApi, getEmployeeAddressesApi } from '@/api';
import { ROUTES } from '@/router/routes';
import { PrivacyName, PrivacyPhone } from '@/components/PrivacyMask';
import { GiftboxTemplate, Employee, GiftboxItem, EmployeeAddress } from '@/types';

interface OrderFormData {
  employeeId: string;
  templateId: string;
  itemIds: string[];
  addressId: string;
  remark?: string;
}

export default function OrderCreate() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<OrderFormData>();
  const [selectedItems, setSelectedItems] = useState<{ id: string; quantity: number }[]>([]);

  const { data: employees } = useQuery({
    queryKey: ['employees-active'],
    queryFn: () => getEmployeesApi({ page: 1, pageSize: 1000, status: 'active' })
  });

  const { data: templates } = useQuery({
    queryKey: ['giftbox-templates-active'],
    queryFn: () => getGiftboxTemplatesApi({ page: 1, pageSize: 100, status: 'active' })
  });

  const { data: items } = useQuery({
    queryKey: ['giftbox-items-all'],
    queryFn: () => getGiftboxItemsApi({ page: 1, pageSize: 1000 })
  });

  const selectedEmployeeId = Form.useWatch('employeeId', form);
  const selectedTemplateId = Form.useWatch('templateId', form);

  const { data: addresses } = useQuery({
    queryKey: ['employee-addresses', selectedEmployeeId],
    queryFn: () => getEmployeeAddressesApi(selectedEmployeeId),
    enabled: !!selectedEmployeeId
  });

  const selectedTemplate = templates?.items?.find(
    (t: GiftboxTemplate) => t.id === selectedTemplateId
  );

  const createMutation = useMutation({
    mutationFn: (data: OrderFormData) => createOrderApi(data),
    onSuccess: () => {
      message.success('订单创建成功，等待审批');
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      navigate(ROUTES.ORDER_LIST);
    },
    onError: () => message.error('创建失败')
  });

  const handleTemplateChange = (templateId: string) => {
    const template = templates?.items?.find((t: GiftboxTemplate) => t.id === templateId);
    if (template && template.items) {
      const defaultItems = template.items.map((item) => ({
        id: item.id,
        quantity: 1
      }));
      setSelectedItems(defaultItems);
      form.setFieldValue('itemIds', defaultItems.map((i) => i.id));
    }
  };

  const handleQuantityChange = (itemId: string, delta: number) => {
    setSelectedItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  };

  const totalAmount = selectedItems.reduce((sum, item) => {
    const giftboxItem = items?.items?.find((i: GiftboxItem) => i.id === item.id);
    return sum + (giftboxItem?.price || 0) * item.quantity;
  }, 0);

  const totalCost = selectedItems.reduce((sum, item) => {
    const giftboxItem = items?.items?.find((i: GiftboxItem) => i.id === item.id);
    return sum + (giftboxItem?.cost || 0) * item.quantity;
  }, 0);

  const handleSubmit = () => {
    form.validateFields().then((values) => {
      createMutation.mutate({
        ...values,
        itemIds: selectedItems.map((i) => i.id)
      });
    });
  };

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.ORDER_LIST)}>
          返回列表
        </Button>
      </div>

      <Card title="创建订单">
        <Form<OrderFormData> form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={24}>
            <Col xs={24} lg={12}>
              <Form.Item
                name="employeeId"
                label="选择员工"
                rules={[{ required: true, message: '请选择员工' }]}
              >
                <Select
                  placeholder="请选择员工"
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    String(option?.children || '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {employees?.items?.map((emp: Employee) => (
                    <Select.Option key={emp.id} value={emp.id}>
                      {emp.employeeNo} - {emp.name} - {emp.department}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} lg={12}>
              <Form.Item
                name="templateId"
                label="选择礼盒模板"
                rules={[{ required: true, message: '请选择礼盒模板' }]}
              >
                <Select
                  placeholder="请选择礼盒模板"
                  onChange={handleTemplateChange}
                  showSearch
                  optionFilterProp="children"
                >
                  {templates?.items?.map((tpl: GiftboxTemplate) => (
                    <Select.Option key={tpl.id} value={tpl.id}>
                      {tpl.name} (¥{tpl.price.toLocaleString()})
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {selectedEmployeeId && (
            <Form.Item
              name="addressId"
              label="选择收货地址"
              rules={[{ required: true, message: '请选择收货地址' }]}
            >
              <Select placeholder="请选择收货地址">
                {addresses?.map((addr: EmployeeAddress) => (
                  <Select.Option key={addr.id} value={addr.id}>
                    <Space>
                      <PrivacyName value={addr.name} />
                      <PrivacyPhone value={addr.phone} />
                      {addr.isDefault && <Tag color="green">默认</Tag>}
                      <span>- {addr.province}{addr.city}{addr.district}{addr.address}</span>
                    </Space>
                  </Select.Option>
                ))}
              </Select>
            </Form.Item>
          )}

          {selectedTemplate && (
            <Card
              title="选择商品（可调整数量）"
              type="inner"
              style={{ marginBottom: 16 }}
            >
              {selectedTemplate.rules && selectedTemplate.rules.length > 0 && (
                <div style={{ marginBottom: 16, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                  <h4 style={{ margin: '0 0 8px' }}>搭配规则：</h4>
                  {selectedTemplate.rules.map((rule) => (
                    <Tag key={rule.id}>
                      {rule.category}：{rule.minCount}-{rule.maxCount}件
                      {rule.required && ' (必填)'}
                    </Tag>
                  ))}
                </div>
              )}
              <List
                dataSource={selectedItems}
                renderItem={(item) => {
                  const giftboxItem = items?.items?.find((i: GiftboxItem) => i.id === item.id);
                  if (!giftboxItem) return null;
                  return (
                    <List.Item key={item.id}>
                      <List.Item.Meta
                        title={giftboxItem.name}
                        description={`${giftboxItem.category} | 单价: ¥${giftboxItem.price.toLocaleString()} | 库存: ${giftboxItem.stock}`}
                      />
                      <Space>
                        <Button
                          icon={<MinusOutlined />}
                          size="small"
                          onClick={() => handleQuantityChange(item.id, -1)}
                        />
                        <span style={{ minWidth: 32, textAlign: 'center' }}>{item.quantity}</span>
                        <Button
                          icon={<PlusOutlined />}
                          size="small"
                          onClick={() => handleQuantityChange(item.id, 1)}
                        />
                        <span style={{ minWidth: 100, textAlign: 'right', color: '#f5222d', fontWeight: 'bold' }}>
                          ¥{(giftboxItem.price * item.quantity).toLocaleString()}
                        </span>
                      </Space>
                    </List.Item>
                  );
                }}
              />
            </Card>
          )}

          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注信息（选填）" />
          </Form.Item>

          <Card style={{ marginBottom: 16 }}>
            <Row gutter={16}>
              <Col xs={8}>
                <Statistic
                  title="商品总数"
                  value={selectedItems.reduce((sum, i) => sum + i.quantity, 0)}
                />
              </Col>
              <Col xs={8}>
                <Statistic
                  title="订单金额"
                  value={totalAmount}
                  precision={2}
                  prefix="¥"
                  valueStyle={{ color: '#f5222d' }}
                />
              </Col>
              <Col xs={8}>
                <Statistic
                  title="成本金额"
                  value={totalCost}
                  precision={2}
                  prefix="¥"
                  valueStyle={{ color: '#fa8c16' }}
                />
              </Col>
            </Row>
          </Card>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending}>
                创建订单
              </Button>
              <Button onClick={() => navigate(ROUTES.ORDER_LIST)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
