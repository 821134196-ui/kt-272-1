import { Card, Descriptions, Button, Space, List, Timeline, Tag, Divider, message, Row, Col, Statistic } from 'antd';
import { ArrowLeftOutlined, EyeOutlined, CheckOutlined, CloseOutlined, PrinterOutlined } from '@ant-design/icons';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { getOrderApi, approveApi, rejectApi, downloadContractApi } from '@/api';
import { OrderStatusBadge, ApprovalStatusBadge, ShipmentStatusBadge } from '@/components/StatusBadge';
import { PrivacyName, PrivacyPhone, PrivacyAddress } from '@/components/PrivacyMask';
import BatchProgressBar from '@/components/ProgressBar';
import { ROUTES } from '@/router/routes';
import { OrderStatus, ApprovalStatus } from '@/types';
import { maskFullAddress } from '@/utils/privacy';
import dayjs from 'dayjs';

export default function OrderDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [showApproval, setShowApproval] = useState(false);
  const [approvalComment, setApprovalComment] = useState('');

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => getOrderApi(id!)
  });

  const approveMutation = useMutation({
    mutationFn: () => approveApi({ orderId: id!, comment: approvalComment, status: 'approved' }),
    onSuccess: () => {
      message.success('审批通过');
      queryClient.invalidateQueries({ queryKey: ['order'] });
      setShowApproval(false);
    },
    onError: () => message.error('操作失败')
  });

  const rejectMutation = useMutation({
    mutationFn: () => rejectApi({ orderId: id!, comment: approvalComment, status: 'rejected' }),
    onSuccess: () => {
      message.success('已拒绝');
      queryClient.invalidateQueries({ queryKey: ['order'] });
      setShowApproval(false);
    },
    onError: () => message.error('操作失败')
  });

  if (isLoading || !order) {
    return <div style={{ textAlign: 'center', padding: 50 }}>加载中...</div>;
  }

  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(ROUTES.ORDER_LIST)}>
          返回列表
        </Button>
        {order.status === OrderStatus.PENDING_APPROVAL && (
          <Space>
            <Button onClick={() => setShowApproval(true)}>
              <EyeOutlined /> 审批
            </Button>
          </Space>
        )}
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="订单信息" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={2}>
              <Descriptions.Item label="订单号">{order.orderNo}</Descriptions.Item>
              <Descriptions.Item label="订单状态">
                <OrderStatusBadge status={order.status} />
              </Descriptions.Item>
              <Descriptions.Item label="员工姓名">
                <PrivacyName value={order.employeeName} />
              </Descriptions.Item>
              <Descriptions.Item label="部门">{order.department}</Descriptions.Item>
              <Descriptions.Item label="礼盒模板">{order.templateName}</Descriptions.Item>
              <Descriptions.Item label="创建时间">{order.createdAt}</Descriptions.Item>
              <Descriptions.Item label="订单金额" span={2}>
                <span style={{ color: '#f5222d', fontSize: 18, fontWeight: 'bold' }}>
                  ¥{order.totalAmount.toLocaleString()}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="成本金额">
                ¥{order.costAmount.toLocaleString()}
              </Descriptions.Item>
              <Descriptions.Item label="利润">
                <span style={{ color: '#52c41a' }}>
                  ¥{(order.totalAmount - order.costAmount).toLocaleString()}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="收货地址" style={{ marginBottom: 16 }}>
            <Descriptions bordered column={1}>
              <Descriptions.Item label="收货人">
                <PrivacyName value={order.address?.name || ''} />
              </Descriptions.Item>
              <Descriptions.Item label="联系电话">
                <PrivacyPhone value={order.address?.phone || ''} />
              </Descriptions.Item>
              <Descriptions.Item label="收货地址">
                <PrivacyAddress
                  value={maskFullAddress(
                    order.address?.province || '',
                    order.address?.city || '',
                    order.address?.district || '',
                    order.address?.address || ''
                  )}
                />
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="订单商品" style={{ marginBottom: 16 }}>
            <List
              dataSource={order.items}
              renderItem={(item) => (
                <List.Item key={item.id}>
                  <List.Item.Meta
                    title={item.itemName}
                    description={`SKU: ${item.sku} | 单价: ¥${item.price.toLocaleString()}`}
                  />
                  <div>
                    <span style={{ marginRight: 16 }}>x {item.quantity}</span>
                    <span style={{ color: '#f5222d', fontWeight: 'bold' }}>
                      ¥{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </List.Item>
              )}
            />
          </Card>

          <Card title="发货批次" style={{ marginBottom: 16 }}>
            <div style={{ marginBottom: 16 }}>
              <BatchProgressBar batches={order.batches} />
            </div>
            <List
              dataSource={order.batches}
              renderItem={(batch) => (
                <List.Item key={batch.id}>
                  <List.Item.Meta
                    title={
                      <Space>
                        <span>{batch.batchNo}</span>
                        <ShipmentStatusBadge status={batch.status} size="small" />
                      </Space>
                    }
                    description={
                      <div>
                        <p style={{ margin: '4px 0' }}>
                          商品：{batch.items?.map((i) => i.itemName).join('、')}
                        </p>
                        <p style={{ margin: '4px 0', color: '#999' }}>
                          预计发货：{batch.estimatedShipDate}
                          {batch.actualShipDate && ` | 实际发货：${batch.actualShipDate}`}
                        </p>
                      </div>
                    }
                  />
                  <div>
                    <Tag>
                      {batch.shippedItems}/{batch.totalItems} 件
                    </Tag>
                  </div>
                </List.Item>
              )}
            />
          </Card>

          {order.approvals && order.approvals.length > 0 && (
            <Card title="审批记录">
              <Timeline
                items={order.approvals.map((approval) => ({
                  color: approval.status === ApprovalStatus.APPROVED ? 'green' : 'red',
                  children: (
                    <div>
                      <Space>
                        <span style={{ fontWeight: 500 }}>{approval.approverName}</span>
                        <ApprovalStatusBadge status={approval.status} size="small" />
                      </Space>
                      <p style={{ margin: '4px 0' }}>{approval.comment}</p>
                      <p style={{ margin: 0, color: '#999', fontSize: 12 }}>
                        {dayjs(approval.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                      </p>
                    </div>
                  )
                }))}
              />
            </Card>
          )}
        </Col>

        <Col xs={24} lg={8}>
          <Card title="订单统计" style={{ marginBottom: 16 }}>
            <Row gutter={[8, 8]}>
              <Col xs={12}>
                <Statistic title="商品总数" value={order.items.reduce((sum, i) => sum + i.quantity, 0)} />
              </Col>
              <Col xs={12}>
                <Statistic title="批次数" value={order.batches.length} />
              </Col>
            </Row>
            <Divider style={{ margin: '12px 0' }} />
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button block icon={<PrinterOutlined />}>
                打印订单
              </Button>
              {order.contract && (
                <Button
                  block
                  icon={<EyeOutlined />}
                  onClick={() => downloadContractApi(order.contract!.id)}
                >
                  下载合同
                </Button>
              )}
            </Space>
          </Card>

          {order.contract && (
            <Card title="合同信息">
              <Descriptions column={1} size="small">
                <Descriptions.Item label="合同号">{order.contract.contractNo}</Descriptions.Item>
                <Descriptions.Item label="报价金额">
                  ¥{order.contract.quotationAmount.toLocaleString()}
                </Descriptions.Item>
                <Descriptions.Item label="实际金额">
                  ¥{order.contract.actualAmount.toLocaleString()}
                </Descriptions.Item>
                <Descriptions.Item label="折扣率">
                  {(order.contract.discountRate * 100).toFixed(1)}%
                </Descriptions.Item>
                {order.contract.signedAt && (
                  <Descriptions.Item label="签订时间">
                    {order.contract.signedAt}
                  </Descriptions.Item>
                )}
              </Descriptions>
            </Card>
          )}
        </Col>
      </Row>

      {showApproval && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onClick={() => setShowApproval(false)}
        >
          <Card
            title="审批订单"
            style={{ width: 500 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ marginBottom: 16 }}>
              <p>订单号：{order.orderNo}</p>
              <p>员工：{order.employeeName}</p>
              <p>金额：¥{order.totalAmount.toLocaleString()}</p>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label>审批意见：</label>
              <textarea
                value={approvalComment}
                onChange={(e) => setApprovalComment(e.target.value)}
                style={{ width: '100%', minHeight: 80, padding: 8 }}
                placeholder="请输入审批意见（选填）"
              />
            </div>
            <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
              <Button onClick={() => setShowApproval(false)}>取消</Button>
              <Button
                danger
                icon={<CloseOutlined />}
                onClick={() => rejectMutation.mutate()}
                loading={rejectMutation.isPending}
              >
                拒绝
              </Button>
              <Button
                type="primary"
                icon={<CheckOutlined />}
                onClick={() => approveMutation.mutate()}
                loading={approveMutation.isPending}
              >
                通过
              </Button>
            </Space>
          </Card>
        </div>
      )}
    </div>
  );
}
