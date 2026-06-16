export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',

  GIFTBOX: '/giftbox',
  GIFTBOX_TEMPLATES: '/giftbox/templates',
  GIFTBOX_TEMPLATE_CREATE: '/giftbox/templates/create',
  GIFTBOX_TEMPLATE_EDIT: '/giftbox/templates/:id/edit',
  GIFTBOX_ITEMS: '/giftbox/items',
  GIFTBOX_RULES: '/giftbox/rules',

  EMPLOYEE: '/employee',
  EMPLOYEE_LIST: '/employee/list',
  EMPLOYEE_IMPORT: '/employee/import',
  EMPLOYEE_QUOTA: '/employee/quota',
  EMPLOYEE_ADDRESSES: '/employee/addresses',

  ORDER: '/order',
  ORDER_LIST: '/order/list',
  ORDER_CREATE: '/order/create',
  ORDER_DETAIL: '/order/:id',
  ORDER_CONTRACTS: '/order/contracts',

  APPROVAL: '/approval',
  APPROVAL_PENDING: '/approval/pending',
  APPROVAL_HISTORY: '/approval/history',

  SHIPMENT: '/shipment',
  SHIPMENT_LIST: '/shipment/list',
  SHIPMENT_BATCHES: '/shipment/batches',
  SHIPMENT_LABEL: '/shipment/label',
  SHIPMENT_TRACKING: '/shipment/tracking',

  FINANCE: '/finance',
  FINANCE_INVOICES: '/finance/invoices',
  FINANCE_RECONCILIATION: '/finance/reconciliation',
  FINANCE_ALLOCATION: '/finance/allocation',

  AFTER_SALES: '/after-sales',
  AFTER_SALES_LIST: '/after-sales/list',
  AFTER_SALES_DETAIL: '/after-sales/:id',
  AFTER_SALES_SIGN_OFF: '/after-sales/sign-off'
} as const;

export type RouteKey = keyof typeof ROUTES;

export interface MenuItem {
  key: string;
  label: string;
  icon?: string;
  path?: string;
  children?: MenuItem[];
  roles?: string[];
  permissions?: string[];
}

export const MENU_ITEMS: MenuItem[] = [
  {
    key: 'dashboard',
    label: '仪表盘',
    icon: 'DashboardOutlined',
    path: ROUTES.DASHBOARD
  },
  {
    key: 'giftbox',
    label: '礼盒配置',
    icon: 'GiftOutlined',
    children: [
      {
        key: 'giftbox-templates',
        label: '模板列表',
        path: ROUTES.GIFTBOX_TEMPLATES
      },
      {
        key: 'giftbox-items',
        label: '内容物管理',
        path: ROUTES.GIFTBOX_ITEMS
      },
      {
        key: 'giftbox-rules',
        label: '搭配规则',
        path: ROUTES.GIFTBOX_RULES
      }
    ]
  },
  {
    key: 'employee',
    label: '员工管理',
    icon: 'TeamOutlined',
    children: [
      {
        key: 'employee-list',
        label: '员工列表',
        path: ROUTES.EMPLOYEE_LIST
      },
      {
        key: 'employee-import',
        label: '批量导入',
        path: ROUTES.EMPLOYEE_IMPORT
      },
      {
        key: 'employee-quota',
        label: '额度配置',
        path: ROUTES.EMPLOYEE_QUOTA
      },
      {
        key: 'employee-addresses',
        label: '地址管理',
        path: ROUTES.EMPLOYEE_ADDRESSES
      }
    ]
  },
  {
    key: 'order',
    label: '订单管理',
    icon: 'ShoppingOutlined',
    children: [
      {
        key: 'order-list',
        label: '订单列表',
        path: ROUTES.ORDER_LIST
      },
      {
        key: 'order-create',
        label: '创建订单',
        path: ROUTES.ORDER_CREATE
      },
      {
        key: 'order-contracts',
        label: '合同报价',
        path: ROUTES.ORDER_CONTRACTS,
        roles: ['admin', 'manager', 'finance']
      }
    ]
  },
  {
    key: 'approval',
    label: '审批管理',
    icon: 'CheckCircleOutlined',
    children: [
      {
        key: 'approval-pending',
        label: '待审批',
        path: ROUTES.APPROVAL_PENDING
      },
      {
        key: 'approval-history',
        label: '审批历史',
        path: ROUTES.APPROVAL_HISTORY
      }
    ]
  },
  {
    key: 'shipment',
    label: '发货管理',
    icon: 'TruckOutlined',
    children: [
      {
        key: 'shipment-list',
        label: '发货单列表',
        path: ROUTES.SHIPMENT_LIST
      },
      {
        key: 'shipment-batches',
        label: '分批发货',
        path: ROUTES.SHIPMENT_BATCHES
      },
      {
        key: 'shipment-label',
        label: '物流单生成',
        path: ROUTES.SHIPMENT_LABEL
      },
      {
        key: 'shipment-tracking',
        label: '物流跟踪',
        path: ROUTES.SHIPMENT_TRACKING
      }
    ]
  },
  {
    key: 'finance',
    label: '财务管理',
    icon: 'AccountBookOutlined',
    roles: ['admin', 'manager', 'finance'],
    children: [
      {
        key: 'finance-invoices',
        label: '发票管理',
        path: ROUTES.FINANCE_INVOICES
      },
      {
        key: 'finance-reconciliation',
        label: '对账管理',
        path: ROUTES.FINANCE_RECONCILIATION
      },
      {
        key: 'finance-allocation',
        label: '部门分摊',
        path: ROUTES.FINANCE_ALLOCATION
      }
    ]
  },
  {
    key: 'after-sales',
    label: '售后管理',
    icon: 'CustomerServiceOutlined',
    children: [
      {
        key: 'after-sales-list',
        label: '售后申请',
        path: ROUTES.AFTER_SALES_LIST
      },
      {
        key: 'after-sales-sign-off',
        label: '签收记录',
        path: ROUTES.AFTER_SALES_SIGN_OFF
      }
    ]
  }
];
