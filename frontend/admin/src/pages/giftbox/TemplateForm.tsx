import { Form, Input, InputNumber, Button, Card, Upload, message, Select, Space, Row, Col } from 'antd';
import { ArrowLeftOutlined, UploadOutlined, PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { getGiftboxTemplateApi, createGiftboxTemplateApi, updateGiftboxTemplateApi, getGiftboxItemsApi, uploadItemImageApi, getCategoriesApi } from '@/api';
import { ROUTES } from '@/router/routes';
import { GiftboxTemplate, GiftboxItem, CombinationRule } from '@/types';

const { TextArea } = Input;

interface TemplateFormData {
  name: string;
  description: string;
  price: number;
  cost: number;
  coverImage: string;
  images: string[];
  itemIds: string[];
  rules: {
    category: string;
    minCount: number;
    maxCount: number;
    required: boolean;
  }[];
}

export default function TemplateForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [form] = Form.useForm<TemplateFormData>();
  const [coverImage, setCoverImage] = useState<string>('');
  const [images, setImages] = useState<string[]>([]);

  const isEdit = !!id;

  const { data: template, isLoading: templateLoading } = useQuery({
    queryKey: ['giftbox-template', id],
    queryFn: () => getGiftboxTemplateApi(id!),
    enabled: isEdit
  });

  const { data: items } = useQuery({
    queryKey: ['giftbox-items-all'],
    queryFn: () => getGiftboxItemsApi({ page: 1, pageSize: 1000 })
  });

  const { data: categories } = useQuery({
    queryKey: ['giftbox-categories'],
    queryFn: getCategoriesApi
  });

  const createMutation = useMutation({
    mutationFn: createGiftboxTemplateApi,
    onSuccess: () => {
      message.success('创建成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-templates'] });
      navigate(ROUTES.GIFTBOX_TEMPLATES);
    },
    onError: () => message.error('创建失败')
  });

  const updateMutation = useMutation({
    mutationFn: (data: Partial<TemplateFormData>) => updateGiftboxTemplateApi(id!, data),
    onSuccess: () => {
      message.success('更新成功');
      queryClient.invalidateQueries({ queryKey: ['giftbox-templates'] });
      navigate(ROUTES.GIFTBOX_TEMPLATES);
    },
    onError: () => message.error('更新失败')
  });

  const handleUpload = async (file: File) => {
    try {
      const result = await uploadItemImageApi(file);
      if (result.url) {
        return result.url;
      }
      message.error('上传失败');
      return null;
    } catch {
      message.error('上传失败');
      return null;
    }
  };

  const uploadProps = (onChange: (url: string) => void) => ({
    beforeUpload: async (file: File) => {
      const isImage = file.type.startsWith('image/');
      if (!isImage) {
        message.error('只能上传图片文件');
        return false;
      }
      const url = await handleUpload(file);
      if (url) {
        onChange(url);
      }
      return false;
    }
  });

  const handleSubmit = (values: TemplateFormData) => {
    const submitData = {
      ...values,
      coverImage: coverImage,
      images
    };

    if (isEdit) {
      updateMutation.mutate(submitData);
    } else {
      createMutation.mutate(submitData);
    }
  };

  if (isEdit && templateLoading) {
    return <div style={{ textAlign: 'center', padding: 50 }}>加载中...</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.GIFTBOX_TEMPLATES)}>
          返回列表
        </Button>
      </div>

      <Card title={isEdit ? '编辑模板' : '新建模板'}>
        <Form<TemplateFormData>
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={
            isEdit && template
              ? {
                  ...template,
                  itemIds: template.items.map((i: GiftboxItem) => i.id),
                  rules: template.rules.map((r: CombinationRule) => ({
                    category: r.category,
                    minCount: r.minCount,
                    maxCount: r.maxCount,
                    required: r.required
                  }))
                }
              : {
                  rules: [{ category: '', minCount: 1, maxCount: 1, required: true }]
                }
          }
        >
          <Row gutter={24}>
            <Col xs={24} lg={12}>
              <Form.Item
                name="name"
                label="模板名称"
                rules={[{ required: true, message: '请输入模板名称' }]}
              >
                <Input placeholder="请输入模板名称" />
              </Form.Item>
            </Col>
            <Col xs={24} lg={6}>
              <Form.Item
                name="price"
                label="售价"
                rules={[{ required: true, message: '请输入售价' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                  prefix="¥"
                  placeholder="0.00"
                />
              </Form.Item>
            </Col>
            <Col xs={24} lg={6}>
              <Form.Item
                name="cost"
                label="成本"
                rules={[{ required: true, message: '请输入成本' }]}
              >
                <InputNumber
                  style={{ width: '100%' }}
                  min={0}
                  precision={2}
                  prefix="¥"
                  placeholder="0.00"
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="description"
            label="模板描述"
            rules={[{ required: true, message: '请输入模板描述' }]}
          >
            <TextArea rows={3} placeholder="请输入模板描述" />
          </Form.Item>

          <Row gutter={24}>
            <Col xs={24} lg={12}>
              <Form.Item label="封面图片" rules={[{ required: true, message: '请上传封面图片' }]}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  {coverImage ? (
                    <div style={{ position: 'relative' }}>
                      <img
                        src={coverImage}
                        alt="cover"
                        style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <Button
                        type="text"
                        danger
                        size="small"
                        style={{ position: 'absolute', top: 0, right: 0 }}
                        onClick={() => setCoverImage('')}
                      >
                        移除
                      </Button>
                    </div>
                  ) : (
                    <Upload {...uploadProps(setCoverImage)}>
                      <Button icon={<UploadOutlined />}>上传封面</Button>
                    </Upload>
                  )}
                </div>
              </Form.Item>
            </Col>
            <Col xs={24} lg={12}>
              <Form.Item label="详情图片">
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  {images.map((img, index) => (
                    <div key={index} style={{ position: 'relative' }}>
                      <img
                        src={img}
                        alt={`img-${index}`}
                        style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
                      />
                      <Button
                        type="text"
                        danger
                        size="small"
                        style={{ position: 'absolute', top: 0, right: 0 }}
                        onClick={() => setImages(images.filter((_, i) => i !== index))}
                      >
                        移除
                      </Button>
                    </div>
                  ))}
                  <Upload {...uploadProps((url) => setImages([...images, url]))}>
                    <Button icon={<UploadOutlined />}>添加图片</Button>
                  </Upload>
                </div>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            name="itemIds"
            label="内容物选择"
            rules={[{ required: true, message: '请选择内容物' }]}
          >
            <Select
              mode="multiple"
              placeholder="请选择包含的内容物"
              style={{ width: '100%' }}
              optionFilterProp="children"
              showSearch
            >
              {items?.items?.map((item: GiftboxItem) => (
                <Select.Option key={item.id} value={item.id}>
                  {item.name} (¥{item.price})
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.List name="rules">
            {(fields, { add, remove }) => (
              <>
                <label style={{ fontWeight: 500, marginBottom: 8, display: 'block' }}>
                  搭配规则
                </label>
                {fields.map(({ key, name, ...restField }) => (
                  <Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                    <Form.Item
                      {...restField}
                      name={[name, 'category']}
                      rules={[{ required: true, message: '请选择类别' }]}
                    >
                      <Select placeholder="类别" style={{ width: 160 }}>
                        {categories?.map((cat: string) => (
                          <Select.Option key={cat} value={cat}>
                            {cat}
                          </Select.Option>
                        ))}
                      </Select>
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'minCount']}
                      rules={[{ required: true, message: '最少' }]}
                    >
                      <InputNumber placeholder="最少" min={0} style={{ width: 100 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'maxCount']}
                      rules={[{ required: true, message: '最多' }]}
                    >
                      <InputNumber placeholder="最多" min={1} style={{ width: 100 }} />
                    </Form.Item>
                    <Form.Item
                      {...restField}
                      name={[name, 'required']}
                      valuePropName="checked"
                    >
                      <Select placeholder="是否必填" style={{ width: 100 }}>
                        <Select.Option value={true}>必填</Select.Option>
                        <Select.Option value={false}>可选</Select.Option>
                      </Select>
                    </Form.Item>
                    <MinusCircleOutlined onClick={() => remove(name)} />
                  </Space>
                ))}
                <Form.Item>
                  <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                    添加规则
                  </Button>
                </Form.Item>
              </>
            )}
          </Form.List>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={createMutation.isPending || updateMutation.isPending}>
                {isEdit ? '保存修改' : '创建模板'}
              </Button>
              <Button onClick={() => navigate(ROUTES.GIFTBOX_TEMPLATES)}>取消</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
