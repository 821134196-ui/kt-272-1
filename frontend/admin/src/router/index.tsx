import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  Outlet
} from 'react-router-dom';
import { Spin } from 'antd';
import { useEffect, useState } from 'react';
import { ROUTES } from './routes';
import { useAuthStore } from '@/store/useAuthStore';
import { useAppStore } from '@/store/useAppStore';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import TemplateList from '@/pages/giftbox/TemplateList';
import TemplateForm from '@/pages/giftbox/TemplateForm';
import ItemList from '@/pages/giftbox/ItemList';
import RuleConfig from '@/pages/giftbox/RuleConfig';
import EmployeeList from '@/pages/employee/EmployeeList';
import EmployeeImport from '@/pages/employee/EmployeeImport';
import QuotaConfig from '@/pages/employee/QuotaConfig';
import AddressList from '@/pages/employee/AddressList';
import OrderList from '@/pages/order/OrderList';
import OrderDetail from '@/pages/order/OrderDetail';
import OrderCreate from '@/pages/order/OrderCreate';
import ContractList from '@/pages/order/ContractList';
import ApprovalList from '@/pages/approval/ApprovalList';
import ApprovalHistory from '@/pages/approval/ApprovalHistory';
import ShipmentList from '@/pages/shipment/ShipmentList';
import BatchList from '@/pages/shipment/BatchList';
import ShippingLabel from '@/pages/shipment/ShippingLabel';
import TrackingList from '@/pages/shipment/TrackingList';
import InvoiceList from '@/pages/finance/InvoiceList';
import Reconciliation from '@/pages/finance/Reconciliation';
import CostAllocation from '@/pages/finance/CostAllocation';
import AfterSalesList from '@/pages/aftersales/AfterSalesList';
import AfterSalesDetail from '@/pages/aftersales/AfterSalesDetail';
import SignOffList from '@/pages/aftersales/SignOffList';

function PrivateRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />;
  }

  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function RoleGuard({ children, roles }: { children: JSX.Element; roles?: string[] }) {
  const hasRole = useAuthStore((state) => state.hasRole);
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (!roles || roles.length === 0) {
      setAllowed(true);
    } else {
      setAllowed(hasRole(roles));
    }
    setChecking(false);
  }, [roles, hasRole]);

  if (checking) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 100 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!allowed) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children;
}

function PageTitle({ title }: { title: string }) {
  const setPageTitle = useAppStore((state) => state.setPageTitle);

  useEffect(() => {
    setPageTitle(title);
  }, [title, setPageTitle]);

  return <Outlet />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<Login />} />

        <Route element={<PrivateRoute />}>
          <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />

          <Route
            element={<PageTitle title="仪表盘" />}
          >
            <Route path={ROUTES.DASHBOARD} element={<Dashboard />} />
          </Route>

          <Route
            element={<PageTitle title="模板列表" />}
          >
            <Route path={ROUTES.GIFTBOX_TEMPLATES} element={<TemplateList />} />
          </Route>
          <Route
            element={<PageTitle title="创建模板" />}
          >
            <Route path={ROUTES.GIFTBOX_TEMPLATE_CREATE} element={<TemplateForm />} />
          </Route>
          <Route
            element={<PageTitle title="编辑模板" />}
          >
            <Route path={ROUTES.GIFTBOX_TEMPLATE_EDIT} element={<TemplateForm />} />
          </Route>
          <Route
            element={<PageTitle title="内容物管理" />}
          >
            <Route path={ROUTES.GIFTBOX_ITEMS} element={<ItemList />} />
          </Route>
          <Route
            element={<PageTitle title="搭配规则配置" />}
          >
            <Route path={ROUTES.GIFTBOX_RULES} element={<RuleConfig />} />
          </Route>

          <Route
            element={<PageTitle title="员工列表" />}
          >
            <Route path={ROUTES.EMPLOYEE_LIST} element={<EmployeeList />} />
          </Route>
          <Route
            element={<PageTitle title="批量导入" />}
          >
            <Route path={ROUTES.EMPLOYEE_IMPORT} element={<EmployeeImport />} />
          </Route>
          <Route
            element={<PageTitle title="额度配置" />}
          >
            <Route path={ROUTES.EMPLOYEE_QUOTA} element={<QuotaConfig />} />
          </Route>
          <Route
            element={<PageTitle title="地址管理" />}
          >
            <Route path={ROUTES.EMPLOYEE_ADDRESSES} element={<AddressList />} />
          </Route>

          <Route
            element={<PageTitle title="订单列表" />}
          >
            <Route path={ROUTES.ORDER_LIST} element={<OrderList />} />
          </Route>
          <Route
            element={<PageTitle title="创建订单" />}
          >
            <Route path={ROUTES.ORDER_CREATE} element={<OrderCreate />} />
          </Route>
          <Route
            element={<PageTitle title="订单详情" />}
          >
            <Route path={ROUTES.ORDER_DETAIL} element={<OrderDetail />} />
          </Route>
          <Route
            element={
              <RoleGuard roles={['admin', 'manager', 'finance']}>
                <PageTitle title="合同报价" />
              </RoleGuard>
            }
          >
            <Route path={ROUTES.ORDER_CONTRACTS} element={<ContractList />} />
          </Route>

          <Route
            element={<PageTitle title="待审批列表" />}
          >
            <Route path={ROUTES.APPROVAL_PENDING} element={<ApprovalList />} />
          </Route>
          <Route
            element={<PageTitle title="审批历史" />}
          >
            <Route path={ROUTES.APPROVAL_HISTORY} element={<ApprovalHistory />} />
          </Route>

          <Route
            element={<PageTitle title="发货单列表" />}
          >
            <Route path={ROUTES.SHIPMENT_LIST} element={<ShipmentList />} />
          </Route>
          <Route
            element={<PageTitle title="分批发货管理" />}
          >
            <Route path={ROUTES.SHIPMENT_BATCHES} element={<BatchList />} />
          </Route>
          <Route
            element={<PageTitle title="物流单生成" />}
          >
            <Route path={ROUTES.SHIPMENT_LABEL} element={<ShippingLabel />} />
          </Route>
          <Route
            element={<PageTitle title="物流跟踪" />}
          >
            <Route path={ROUTES.SHIPMENT_TRACKING} element={<TrackingList />} />
          </Route>

          <Route
            element={
              <RoleGuard roles={['admin', 'manager', 'finance']}>
                <PageTitle title="发票管理" />
              </RoleGuard>
            }
          >
            <Route path={ROUTES.FINANCE_INVOICES} element={<InvoiceList />} />
          </Route>
          <Route
            element={
              <RoleGuard roles={['admin', 'manager', 'finance']}>
                <PageTitle title="对账管理" />
              </RoleGuard>
            }
          >
            <Route path={ROUTES.FINANCE_RECONCILIATION} element={<Reconciliation />} />
          </Route>
          <Route
            element={
              <RoleGuard roles={['admin', 'manager', 'finance']}>
                <PageTitle title="部门分摊" />
              </RoleGuard>
            }
          >
            <Route path={ROUTES.FINANCE_ALLOCATION} element={<CostAllocation />} />
          </Route>

          <Route
            element={<PageTitle title="售后申请列表" />}
          >
            <Route path={ROUTES.AFTER_SALES_LIST} element={<AfterSalesList />} />
          </Route>
          <Route
            element={<PageTitle title="售后详情" />}
          >
            <Route path={ROUTES.AFTER_SALES_DETAIL} element={<AfterSalesDetail />} />
          </Route>
          <Route
            element={<PageTitle title="签收记录" />}
          >
            <Route path={ROUTES.AFTER_SALES_SIGN_OFF} element={<SignOffList />} />
          </Route>

          <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
