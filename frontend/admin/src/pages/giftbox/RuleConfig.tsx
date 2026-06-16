import { Card, Select, Form, InputNumber, Button, Space, message, Table, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import {
  getGiftboxTemplatesApi,
  getCombinationRulesApi,
  createCombinationRuleApi,
  updateCombinationRuleApi,
  deleteCombinationRuleApi,
  getCategoriesApi
} from '@/api';
import { GiftboxTemplate, CombinationRule } from '@/types';

export default function RuleConfig() {
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [form] = Form.useForm();

  const { data: templates } = useQuery({
    queryKey: ['giftbox-templates-select'],
    queryFn: () => getGiftboxTemplatesApi({ page: 1, pageSize: 1000, status: 'active' })
  });

  const { data: rules, isLoading } = useQuery({
    queryKey: ['combination-rules', selectedTemplate],
    queryFn: () => getCombinationRulesApi(selectedTemplate),
    enabled: !!selectedTemplate
  });

  const { data: categories } = useQuery({
    queryKey: ['giftbox-categories'],
    queryFn: getCategoriesApi
  });

  const createMutation = useMutation({
    mutationFn: (data: Omit<CombinationRule, 'id' | 'templateId'>) =>
      createCombinationRuleApi(selectedTemplate, data),
    onSuccess: () => {
      message.success('规则创建成功');
      queryClient.invalidateQueries({ queryKey: ['combination-rules'] });
      form.resetFields();
    },
    onError: () => message.error('创建失败')
  });

  const updateMutation = useMutation({
    mutationFn: ({ ruleId, data }: { ruleId: string; data: Partial<CombinationRule> }) =>
      updateCombinationRuleApi(selectedTemplate, ruleId, data),
    onSuccess: () => {
      message.success('规则更新成功');
      queryClient.invalidateQueries({ queryKey: ['combination-rules'] });
    },
    onError: () => message.error('更新失败')
  });

  const deleteMutation = useMutation({
    mutationFn: (ruleId: string) => deleteCombinationRuleApi(selectedTemplate, ruleId),
    onSuccess: () => {
      message.success('规则删除成功');
      queryClient.invalidateQueries({ queryKey: ['combination-rules'] });
    },
    onError: () => message.error('删除失败')
  });

  const handleAddRule = (values: any) => {
    createMutation.mutate(values);
  };

  const columns = [
    {
      title: '类别',
      dataIndex: 'category',
      width: 180,
      render: (category: string) => <Tag color="blue">{category}</Tag>
    },
    {
      title: '最少数量',
      dataIndex: 'minCount',
      width: 120,
      render: (count: number, record: CombinationRule) => (
        <InputNumber
          min={0}
          value={count}
          onChange={(value) =>
            updateMutation.mutate({
              ruleId: record.id,
              data: { minCount: value as number }
            })
          }
        />
      )
    },
    {
      title: '最大数量',
      dataIndex: 'maxCount',
      width: 120,
      render: (count: number, record: CombinationRule) => (
        <InputNumber
          min={1}
          value={count}
          onChange={(value) =>
            updateMutation.mutate({
              ruleId: record.id,
              data: { maxCount: value as number }
            })
          }
        />
      )
    },
    {
      title: '是否必填',
      dataIndex: 'required',
      width: 120,
      render: (required: boolean, record: CombinationRule) => (
        <Select
          value={required}
          onChange={(value) =>
            updateMutation.mutate({
              ruleId: record.id,
              data: { required: value }
            })
          }
          style={{ width: 100 }}
        >
          <Select.Option value={true}>是</Select.Option>
          <Select.Option value={false}>否</Select.Option>
        </Select>
      )
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
      render: (_: any, record: CombinationRule) => (
        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          onClick={() => deleteMutation.mutate(record.id)}
        >
          删除
        </Button>
      )
    }
  ];

  return (
    <div>
      <Card title="选择模板" style={{ marginBottom: 16 }}>
        <Select
          placeholder="请选择要配置规则的模板"
          value={selectedTemplate || undefined}
          onChange={setSelectedTemplate}
          style={{ width: 320 }}
          showSearch
          optionFilterProp="children"
        >
          {templates?.items?.map((template: GiftboxTemplate) => (
            <Select.Option key={template.id} value={template.id}>
              {template.name}
            </Select.Option>
          ))}
        </Select>
      </Card>

      {selectedTemplate && (
        <>
          <Card title="添加规则" style={{ marginBottom: 16 }}>
            <Form form={form} layout="inline" onFinish={handleAddRule}>
              <Form.Item
                name="category"
                rules={[{ required: true, message: '请选择类别' }]}
              >
                <Select placeholder="选择类别" style={{ width: 160 }}>
                  {categories?.map((cat) => (
                    <Select.Option key={cat} value={cat}>
                      {cat}
                    </Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="minCount"
                rules={[{ required: true, message: '最少数量' }]}
              >
                <InputNumber placeholder="最少" min={0} style={{ width: 100 }} />
              </Form.Item>
              <Form.Item
                name="maxCount"
                rules={[{ required: true, message: '最大数量' }]}
              >
                <InputNumber placeholder="最大" min={1} style={{ width: 100 }} />
              </Form.Item>
              <Form.Item
                name="required"
                rules={[{ required: true, message: '是否必填' }]}
              >
                <Select placeholder="是否必填" style={{ width: 100 }}>
                  <Select.Option value={true}>必填</Select.Option>
                  <Select.Option value={false}>可选</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<PlusOutlined />}
                  loading={createMutation.isPending}
                >
                  添加
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Card title="已有规则">
            <Table
              dataSource={rules || []}
              columns={columns}
              rowKey="id"
              loading={isLoading}
              pagination={false}
            />
          </Card>
        </>
      )}
    </div>
  );
}
