import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Space, Descriptions, Card, Table, Tag, Form, Input, InputNumber, Select, message, Divider, Row, Col, Steps } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined, CheckOutlined, CloseOutlined, RedoOutlined, StopOutlined, SendOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { AfterSalesStatusBadge, ApprovalStatusBadge } from '@/components/StatusBadge';
import { PrivacyName, PrivacyPhone, PrivacyAddress } from '@/components/PrivacyMask';
import { getAfterSalesApi, getOrderApi, approveAfterSalesApi, rejectAfterSalesApi, processRefundApi, reissueShipmentApi, returnShipmentApi, closeAfterSalesApi } from '@/api';
import { AfterSalesStatus, AfterSalesItem } from '@/types';

const AfterSalesDetail: React.FC = () => {
  const queryClient = useQueryClient();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [processType, setProcessType] = useState<string>('');
  const [processForm] = Form.useForm();

  const { data: afterSales, isLoading } = useQuery({
    queryKey: ['afterSales', id],
    queryFn: () => id ? getAfterSalesApi(id) : null,
    enabled: !!id,
  });

  const { data: order } = useQuery({
    queryKey: ['order', afterSales?.orderId],
    queryFn: () => afterSales ? getOrderApi(afterSales.orderId) : null,
    enabled: !!afterSales,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      approveAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('审批通过');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      rejectAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('已拒绝');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const refundMutation = useMutation({
    mutationFn: ({ id, refundAmount, comment }: { id: string; refundAmount: number; comment: string }) =>
      processRefundApi(id, refundAmount, comment),
    onSuccess: () => {
      message.success('退款处理成功');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('退款处理失败');
    },
  });

  const reissueMutation = useMutation({
    mutationFn: ({ id, shipmentId, comment }: { id: string; shipmentId: string; comment: string }) =>
      reissueShipmentApi(id, shipmentId, comment),
    onSuccess: () => {
      message.success('补发处理成功');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('补发处理失败');
    },
  });

  const returnMutation = useMutation({
    mutationFn: ({ id, trackingNo, carrier, comment }: { id: string; trackingNo: string; carrier: string; comment: string }) =>
      returnShipmentApi(id, trackingNo, carrier, comment),
    onSuccess: () => {
      message.success('退货登记成功');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('退货登记失败');
    },
  });

  const closeMutation = useMutation({
    mutationFn: ({ id, comment }: { id: string; comment: string }) =>
      closeAfterSalesApi(id, comment),
    onSuccess: () => {
      message.success('售后已关闭');
      setProcessType('');
      queryClient.invalidateQueries({ queryKey: ['afterSales', id] });
    },
    onError: () => {
      message.error('操作失败');
    },
  });

  const getTypeTag = (type: string) => {
    const typeMap: Record<string, { color: string; text: string }> = {
      refund: { color: 'red', text: '退款' },
      reissue: { color: 'blue', text: '补发' },
      return: { color: 'orange', text: '退货' },
      exchange: { color: 'purple', text: '换货' },
    };
    const info = typeMap[type] || { color: 'default', text: type };
    return <Tag color={info.color}>{info.text}</Tag>;
  };

  const getTotalAmount = (items: AfterSalesItem[]) => {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const handleProcessSubmit = (values: any) => {
    if (!afterSales) return;
    const data = {
      id: afterSales.id,
      comment: values.comment,
    };
    switch (processType) {
      case 'approve':
        approveMutation.mutate(data);
        break;
      case 'reject':
        rejectMutation.mutate(data);
        break;
      case 'refund':
        refundMutation.mutate({ ...data, refundAmount: values.refundAmount });
        break;
      case 'reissue':
        reissueMutation.mutate({ ...data, shipmentId: values.shipmentId });
        break;
      case 'return':
        returnMutation.mutate({
          ...data,
          trackingNo: values.trackingNo,
          carrier: values.carrier,
        });
        break;
      case 'close':
        closeMutation.mutate(data);
        break;
    }
  };

  const getStepItems = () => {
    interface StepItem {
      title: string;
      description?: string;
      status: 'wait' | 'error' | 'finish' | 'process';
    }
    const items: StepItem[] = [
      { title: '提交申请', description: afterSales?.createdAt ? dayjs(afterSales.createdAt).format('YYYY-MM-DD HH:mm') : '', status: 'finish' },
    ];
    if (afterSales?.approval) {
      items.push({
        title: afterSales.approval.status === 'approved' ? '审批通过' : '审批拒绝',
        description: afterSales.approval.createdAt ? dayjs(afterSales.approval.createdAt).format('YYYY-MM-DD HH:mm') : '',
        status: afterSales.approval.status === 'approved' ? 'finish' : 'error',
      });
    }
    if (afterSales?.status === AfterSalesStatus.PROCESSING) {
      items.push({ title: '处理中', description: '', status: 'process' });
    }
    if ([AfterSalesStatus.REFUNDED, AfterSalesStatus.REISSUED, AfterSalesStatus.CLOSED].includes(afterSales?.status as any)) {
      items.push({
        title:
          afterSales?.status === AfterSalesStatus.REFUNDED ? '已退款' :
          afterSales?.status === AfterSalesStatus.REISSUED ? '已补发' : '已关闭',
        description: afterSales?.updatedAt ? dayjs(afterSales.updatedAt).format('YYYY-MM-DD HH:mm') : '',
        status: 'finish',
      });
    }
    if (afterSales?.status === AfterSalesStatus.REJECTED) {
      items.push({ title: '已拒绝', description: '', status: 'error' });
    }
    return items;
  };

  if (isLoading) {
    return <div style={{ padding: 24 }}>加载中...</div>;
  }

  if (!afterSales) {
    return <div style={{ padding: 24 }}>未找到售后记录</div>;
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)}>
          返回列表
        </Button>
        <Space>
          {afterSales.status === AfterSalesStatus.PENDING && (
            <>
              <Button type="primary" icon={<CheckOutlined />} onClick={() => setProcessType('approve')}>
                通过
              </Button>
              <Button danger icon={<CloseOutlined />} onClick={() => setProcessType('reject')}>
                拒绝
              </Button>
            </>
          )}
          {afterSales.status === AfterSalesStatus.PROCESSING && (
            <>
              {afterSales.type === 'refund' && (
                <Button type="primary" icon={<RedoOutlined />} onClick={() => setProcessType('refund')}>
                  退款
                </Button>
              )}
              {afterSales.type === 'reissue' && (
                <Button type="primary" icon={<SendOutlined />} onClick={() => setProcessType('reissue')}>
                  补发
                </Button>
              )}
              {afterSales.type === 'return' && (
                <Button type="primary" onClick={() => setProcessType('return')}>
                  登记退货
                </Button>
              )}
            </>
          )}
          {afterSales.status !== AfterSalesStatus.CLOSED && (
            <Button icon={<StopOutlined />} onClick={() => setProcessType('close')}>
              关闭售后
            </Button>
          )}
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Steps current={getStepItems().length - 1} items={getStepItems()} size="small" />
      </Card>

      <Row gutter={16}>
        <Col span={16}>
          <Card title="售后信息" size="small" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2} size="small">
              <Descriptions.Item label="售后单号">{afterSales.afterSalesNo}</Descriptions.Item>
              <Descriptions.Item label="关联订单">{afterSales.orderNo}</Descriptions.Item>
              <Descriptions.Item label="申请人">
                <PrivacyName value={afterSales.employeeName} />
              </Descriptions.Item>
              <Descriptions.Item label="类型">{getTypeTag(afterSales.type)}</Descriptions.Item>
              <Descriptions.Item label="状态">
                <AfterSalesStatusBadge status={afterSales.status} />
              </Descriptions.Item>
              <Descriptions.Item label="申请时间">
                {dayjs(afterSales.createdAt).format('YYYY-MM-DD HH:mm:ss')}
              </Descriptions.Item>
              <Descriptions.Item label="问题原因" span={2}>{afterSales.reason}</Descriptions.Item>
              <Descriptions.Item label="详细描述" span={2}>{afterSales.description}</Descriptions.Item>
              {afterSales.refundAmount !== undefined && (
                <Descriptions.Item label="退款金额" span={2}>
                  <span style={{ color: '#f5222d', fontWeight: 'bold', fontSize: 18 }}>
                    ¥{afterSales.refundAmount.toFixed(2)}
                  </span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card title="涉及商品" size="small" style={{ marginBottom: 16 }}>
            <Table
              dataSource={afterSales.items}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: '商品名称', dataIndex: 'itemName', key: 'itemName' },
                { title: 'SKU', dataIndex: 'sku', key: 'sku', width: 140 },
                { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 80 },
                { title: '单价', dataIndex: 'price', key: 'price', width: 100, render: (v) => `¥${v}` },
                {
                  title: '小计',
                  key: 'subtotal',
                  width: 120,
                  render: (_: any, record: AfterSalesItem) => `¥${(record.price * record.quantity).toFixed(2)}`,
                },
              ]}
            />
            <div style={{ textAlign: 'right', marginTop: 12, fontWeight: 'bold', fontSize: 16 }}>
              合计：<span style={{ color: '#f5222d' }}>¥{getTotalAmount(afterSales.items).toFixed(2)}</span>
            </div>
          </Card>

          {afterSales.approval && (
            <Card title="审批记录" size="small" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="审批人">
                  <PrivacyName value={afterSales.approval.approverName} />
                </Descriptions.Item>
                <Descriptions.Item label="审批结果">
                  <ApprovalStatusBadge status={afterSales.approval.status} />
                </Descriptions.Item>
                <Descriptions.Item label="审批时间">
                  {dayjs(afterSales.approval.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
                <Descriptions.Item label="审批意见" span={2}>
                  {afterSales.approval.comment || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}

          {afterSales.signOff && (
            <Card title="签收记录" size="small">
              <Descriptions bordered column={2} size="small">
                <Descriptions.Item label="签收人">
                  <PrivacyName value={afterSales.signOff.employeeName} />
                </Descriptions.Item>
                <Descriptions.Item label="签收时间">
                  {dayjs(afterSales.signOff.signedAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
                <Descriptions.Item label="备注" span={2}>
                  {afterSales.signOff.remark || '-'}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}
        </Col>

        <Col span={8}>
          {order && (
            <Card title="订单信息" size="small" style={{ marginBottom: 16 }}>
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="订单号">{order.orderNo}</Descriptions.Item>
                <Descriptions.Item label="模板">{order.templateName}</Descriptions.Item>
                <Descriptions.Item label="订单金额">¥{order.totalAmount.toFixed(2)}</Descriptions.Item>
                <Descriptions.Item label="下单时间">
                  {dayjs(order.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </Descriptions.Item>
              </Descriptions>

              <Divider style={{ margin: '12px 0' }} />

              <h4 style={{ marginBottom: 8 }}>收货信息</h4>
              <Descriptions bordered column={1} size="small">
                <Descriptions.Item label="收货人">
                  <PrivacyName value={order.address?.name || ''} />
                </Descriptions.Item>
                <Descriptions.Item label="联系电话">
                  <PrivacyPhone value={order.address?.phone || ''} />
                </Descriptions.Item>
                <Descriptions.Item label="收货地址">
                  <PrivacyAddress
                    province={order.address?.province}
                    city={order.address?.city}
                    district={order.address?.district}
                    address={order.address?.address}
                  />
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}

          {processType && (
            <Card
              title={
                {
                  approve: '审批通过',
                  reject: '拒绝申请',
                  refund: '处理退款',
                  reissue: '补发商品',
                  return: '登记退货',
                  close: '关闭售后',
                }[processType] || '处理售后'
              }
              size="small"
            >
              <Form
                form={processForm}
                layout="vertical"
                onFinish={handleProcessSubmit}
              >
                {processType === 'refund' && (
                  <Form.Item
                    name="refundAmount"
                    label="退款金额"
                    rules={[{ required: true, message: '请输入退款金额' }]}
                    initialValue={getTotalAmount(afterSales.items)}
                  >
                    <InputNumber style={{ width: '100%' }} prefix="¥" min={0} step={0.01} />
                  </Form.Item>
                )}
                {processType === 'reissue' && (
                  <Form.Item
                    name="shipmentId"
                    label="关联发货单ID"
                    rules={[{ required: true, message: '请输入发货单ID' }]}
                  >
                    <Input placeholder="请输入新的发货单ID" />
                  </Form.Item>
                )}
                {processType === 'return' && (
                  <>
                    <Form.Item
                      name="carrier"
                      label="物流公司"
                      rules={[{ required: true, message: '请选择物流公司' }]}
                    >
                      <Select placeholder="请选择">
                        <Select.Option value="sf">顺丰速运</Select.Option>
                        <Select.Option value="jd">京东物流</Select.Option>
                        <Select.Option value="zt">中通快递</Select.Option>
                        <Select.Option value="yt">圆通速递</Select.Option>
                      </Select>
                    </Form.Item>
                    <Form.Item
                      name="trackingNo"
                      label="退货物流单号"
                      rules={[{ required: true, message: '请输入物流单号' }]}
                    >
                      <Input placeholder="请输入退货物流单号" />
                    </Form.Item>
                  </>
                )}
                <Form.Item
                  name="comment"
                  label="处理意见"
                  rules={[{ required: ['reject', 'close'].includes(processType), message: '请输入处理意见' }]}
                >
                  <Input.TextArea
                    rows={4}
                    placeholder={
                      {
                        approve: '请输入审批意见（选填）',
                        reject: '请输入拒绝原因',
                        refund: '请输入退款备注（选填）',
                        reissue: '请输入补发备注（选填）',
                        return: '请输入退货备注（选填）',
                        close: '请输入关闭原因',
                      }[processType] || '请输入处理意见'
                    }
                  />
                </Form.Item>
                <Form.Item>
                  <Space>
                    <Button
                      type="primary"
                      htmlType="submit"
                      danger={['reject', 'close'].includes(processType)}
                      loading={
                        approveMutation.isPending ||
                        rejectMutation.isPending ||
                        refundMutation.isPending ||
                        reissueMutation.isPending ||
                        returnMutation.isPending ||
                        closeMutation.isPending
                      }
                      block
                    >
                      确认提交
                    </Button>
                    <Button block onClick={() => setProcessType('')}>
                      取消
                    </Button>
                  </Space>
                </Form.Item>
              </Form>
            </Card>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default AfterSalesDetail;
